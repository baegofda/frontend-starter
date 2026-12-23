import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const CHECK_SCRIPTS = ['typecheck', 'lint', 'format:check', 'test'];
const CODE_EXTENSIONS = [
  '.ts',
  '.tsx',
  '.mts',
  '.cts',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
  '.json',
  '.html',
];
const GIT_TIMEOUT_MS = 20000;
const CHECK_TIMEOUT_MS = 180000;
const TOTAL_BUDGET_MS = 420000;
const MIN_CHECK_BUDGET_MS = 10000;
const MAX_FAILURE_BLOCKS = 3;
const MAX_REVIEW_REQUESTS = 2;
const REVIEWER_AGENT = 'reviewer';
const REVIEW_REPORT_MARKERS = ['## 지적', '지적 사항이 없습니다'];
const OUTPUT_LINE_LIMIT = 50;
const MAX_BUFFER_BYTES = 64 * 1024 * 1024;
const CACHE_PATH_PREFIX = '.claude/.cache/';
const EXHAUSTED = 'exhausted';
const UNKNOWN_CAUSES = {
  error: '실행 오류(pnpm을 찾지 못했거나 프로세스를 시작하지 못함)',
  timeout: '시간 초과',
  empty: '출력 없이 실패',
  budget: '훅의 전체 시간 예산이 남지 않아 실행하지 않음',
};

const startedAt = Date.now();
const mode = process.argv[2] ?? 'stop';

const attempt = (task, fallback) => {
  try {
    return task();
  } catch {
    return fallback;
  }
};

const writeOutput = (output) => {
  process.stdout.write(`${JSON.stringify(output)}\n`);
};

const warn = (message) => {
  writeOutput({ systemMessage: `[검증 하네스] ${message}` });
};

const readStdin = async () => {
  const chunks = [];

  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString('utf-8');
};

const fallbackDir = () => process.env.CLAUDE_PROJECT_DIR || process.cwd();

const startDir = (payload) =>
  typeof payload.cwd === 'string' && payload.cwd !== ''
    ? payload.cwd
    : fallbackDir();

const resolveGitRoot = (payload) =>
  attempt(
    () =>
      execFileSync('git', ['rev-parse', '--show-toplevel'], {
        cwd: startDir(payload),
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'ignore'],
        timeout: GIT_TIMEOUT_MS,
      }).trim(),
    null,
  ) ?? fallbackDir();

const findRootWithoutGit = (payload) => {
  let dir = path.resolve(startDir(payload));

  while (!existsSync(path.join(dir, '.git'))) {
    const parent = path.dirname(dir);

    if (parent === dir) {
      return fallbackDir();
    }

    dir = parent;
  }

  return dir;
};

const createStore = (root) => {
  const cacheDir = path.join(root, '.claude', '.cache');
  const fileOf = (name) => path.join(cacheDir, name);

  return {
    read: (name) =>
      attempt(() => readFileSync(fileOf(name), 'utf-8').trim(), null),
    write: (name, value) =>
      attempt(() => {
        mkdirSync(cacheDir, { recursive: true });
        writeFileSync(fileOf(name), `${value}\n`);

        return true;
      }, false),
    remove: (name) => {
      attempt(() => rmSync(fileOf(name), { force: true }), null);
    },
    has: (name) => existsSync(fileOf(name)),
  };
};

const readRecord = (store, name) => {
  const [fingerprint = '', count = ''] = (store.read(name) ?? '').split(' ');

  return { fingerprint, count };
};

const isOutsideCache = (file) => !file.startsWith(CACHE_PATH_PREFIX);

const createGit = (root) => (args) =>
  execFileSync('git', args, {
    cwd: root,
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: GIT_TIMEOUT_MS,
    maxBuffer: MAX_BUFFER_BYTES,
  });

const listChangedPaths = (git) =>
  git(['status', '--porcelain=v1', '-z', '--untracked-files=all'])
    .split('\0')
    .reduce(
      ({ paths, isOriginPath }, entry) => {
        if (isOriginPath) {
          return { paths: [...paths, entry], isOriginPath: false };
        }

        if (entry.length < 4) {
          return { paths, isOriginPath: false };
        }

        const status = entry.slice(0, 2);
        const hasOriginPath = status.includes('R') || status.includes('C');

        return {
          paths: [...paths, entry.slice(3)],
          isOriginPath: hasOriginPath,
        };
      },
      { paths: [], isOriginPath: false },
    )
    .paths.filter(isOutsideCache);

const computeFingerprint = (root, git) => {
  const hasHead =
    spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD'], {
      cwd: root,
      stdio: 'ignore',
      timeout: GIT_TIMEOUT_MS,
    }).status === 0;
  const base = hasHead
    ? 'HEAD'
    : git(['hash-object', '-t', 'tree', '--stdin']).trim();
  const hash = createHash('sha256');

  hash.update(git(['diff', '--binary', base]));

  const untracked = git(['ls-files', '--others', '--exclude-standard', '-z'])
    .split('\0')
    .filter((file) => file !== '' && isOutsideCache(file))
    .sort();

  for (const file of untracked) {
    hash.update(`\0${file}\0`);
    hash.update(
      attempt(() => readFileSync(path.join(root, file)), '\0unreadable\0'),
    );
  }

  return hash.digest('hex');
};

const readScripts = (root) =>
  attempt(() => {
    const { scripts } = JSON.parse(
      readFileSync(path.join(root, 'package.json'), 'utf-8'),
    );

    return scripts ?? {};
  }, {});

const runCheck = (root, script) => {
  const remaining = TOTAL_BUDGET_MS - (Date.now() - startedAt);

  if (remaining < MIN_CHECK_BUDGET_MS) {
    return { script, verdict: 'unknown', cause: 'budget' };
  }

  const result = spawnSync('pnpm', ['-s', script], {
    cwd: root,
    encoding: 'utf-8',
    timeout: Math.min(CHECK_TIMEOUT_MS, remaining),
    maxBuffer: MAX_BUFFER_BYTES,
    env: { ...process.env, CI: 'true', FORCE_COLOR: '0', NO_COLOR: '1' },
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
  const errorCode = result.error?.code;

  if (errorCode === 'ETIMEDOUT') {
    return { script, verdict: 'unknown', cause: 'timeout' };
  }

  if (result.error) {
    return { script, verdict: 'unknown', cause: 'error' };
  }

  if (result.status === null) {
    return { script, verdict: 'unknown', cause: 'timeout' };
  }

  if (result.status === 0) {
    return { script, verdict: 'pass' };
  }

  if (output === '') {
    return { script, verdict: 'unknown', cause: 'empty' };
  }

  return { script, verdict: 'fail', status: result.status, output };
};

const headOutput = (output) => {
  const lines = output.split('\n');
  const head = lines.slice(0, OUTPUT_LINE_LIMIT).join('\n');
  const restCount = lines.length - OUTPUT_LINE_LIMIT;

  if (restCount > 0) {
    return `${head}\n... (${restCount}줄 생략)`;
  }

  return head;
};

const describeUnknown = (unknown) =>
  unknown
    .map(({ script, cause }) => `${script}: ${UNKNOWN_CAUSES[cause]}`)
    .join(', ');

const describeVerdict = ({ script, verdict, cause }) => {
  if (verdict === 'pass') {
    return `- ${script}: 통과`;
  }

  if (verdict === 'cached') {
    return `- ${script}: 통과(같은 변경분에서 이전에 통과한 기록)`;
  }

  return `- ${script}: 판정 못 함, 이유는 ${UNKNOWN_CAUSES[cause]}`;
};

const failureNames = (failures) =>
  failures.map(({ script }) => script).join(', ');

const buildFailureReason = (failures, blockCount) => {
  const sections = failures.map(
    ({ script, status, output }) =>
      `### pnpm -s ${script} (exit ${status})\n${headOutput(output)}`,
  );

  return [
    `[검사 게이트] 종료 전에 통과해야 하는 검사가 실패했습니다. 실패한 검사는 ${failureNames(failures)}입니다. (차단 ${blockCount}/${MAX_FAILURE_BLOCKS})`,
    ...sections,
    [
      '이번 작업의 변경 때문에 생긴 실패라면 사용자에게 묻지 않고 코드에서 원인을 찾아 고친 뒤 다시 작업을 마쳐야 합니다.',
      '규칙을 끄거나(eslint-disable, @ts-ignore, any) 테스트를 건너뛰지(skip, only) 않습니다.',
      '이번 작업의 변경과 관련 없는 기존 실패라면(사용자가 고치던 파일 등) 고치지 말고, 어떤 검사가 왜 실패하는지 사용자에게 그대로 보고하고 마칩니다.',
    ].join(' '),
  ].join('\n\n');
};

const buildReviewReason = (verdicts, unknown, requestCount) => {
  const lines = [];

  if (unknown.length > 0) {
    lines.push(
      `[판정하지 못한 검사] ${describeUnknown(unknown)}. 환경 문제일 수 있으므로 고치려 하지 말고, 이 내용을 사용자에게 그대로 보고합니다.`,
    );
  }

  const verdictLines =
    verdicts.length > 0
      ? verdicts.map(describeVerdict)
      : ['- package.json에 실행할 검사 스크립트가 없습니다.'];

  lines.push(
    `[리뷰 요청] 훅이 확인한 검사 판정은 다음과 같습니다. (같은 변경분에 대한 리뷰 요청 ${requestCount}/${MAX_REVIEW_REQUESTS})`,
    ...verdictLines,
    '종료하기 전에 아래 순서를 따라야 합니다.',
    '1. reviewer 서브에이전트에 현재 변경분(git diff HEAD와 추적하지 않는 파일) 검토를 맡깁니다. 이때 위 검사 판정 목록을 그대로 함께 전달합니다.',
    '2. reviewer의 판정이 반려이면 [P1] 지적만 developer 서브에이전트에 넘겨 고치게 한 뒤 다시 작업을 마칩니다. 이 자동 수정과 재리뷰는 한 작업에서 2회까지만 하고, 그래도 반려이면 멈추고 남은 지적을 사용자에게 보고합니다.',
    '3. reviewer의 판정이 승인이고 developer의 구현이 끝난 단계라면 qa 서브에이전트에 완료 기준 확인을 맡깁니다. 구현이 아직 남았거나 이 작업에서 qa를 이미 실행했다면 qa를 부르지 않습니다.',
    '4. [P2], [P3], [Q] 지적과 qa의 결함은 고치지 않습니다. 번호가 붙은 목록을 요약하지 않고 그대로 사용자에게 보고한 뒤 어떤 번호를 진행할지 묻고 멈춥니다.',
    '5. 커밋과 푸시는 사용자가 명시적으로 요청할 때만 합니다.',
  );

  return lines.join('\n');
};

const recordTouched = (payload) => {
  createStore(findRootWithoutGit(payload)).write(
    'touched',
    new Date().toISOString(),
  );
};

const recordReviewed = (payload) => {
  const handbackMessage = payload.tool_input?.message;
  const message = [payload.last_assistant_message, handbackMessage]
    .filter((text) => typeof text === 'string')
    .join('\n');
  const hasReport = REVIEW_REPORT_MARKERS.some((marker) =>
    message.includes(marker),
  );

  if (payload.agent_type !== REVIEWER_AGENT || !hasReport) {
    return;
  }

  const root = resolveGitRoot(payload);
  const store = createStore(root);
  const fingerprint = attempt(
    () => computeFingerprint(root, createGit(root)),
    null,
  );

  if (fingerprint === null) {
    return;
  }

  store.write('last-reviewed', fingerprint);
  store.remove('touched');
  store.remove('review-requests');
};

const handleFailures = (store, fingerprint, failures) => {
  const names = failureNames(failures);

  if (!store.has('touched')) {
    warn(
      `검사가 실패한 상태입니다(${names}). Claude가 파일을 바꾼 흔적이 없어 종료를 막지 않았습니다.`,
    );

    return;
  }

  const previous = readRecord(store, 'failures');

  if (previous.fingerprint === fingerprint) {
    warn(
      `검사가 아직 실패한 상태입니다(${names}). 직전에 막은 것과 같은 변경분이라 다시 막지 않았습니다.`,
    );

    return;
  }

  const blockCount = (Number(previous.count) || 0) + 1;
  const isSaved = store.write('failures', `${fingerprint} ${blockCount}`);

  if (!isSaved) {
    warn(
      `검사가 실패한 상태입니다(${names}). 차단 기록을 남기지 못해 종료를 막지 않았습니다.`,
    );

    return;
  }

  if (blockCount > MAX_FAILURE_BLOCKS) {
    warn(
      `검사가 아직 실패한 상태입니다(${names}). 이미 ${MAX_FAILURE_BLOCKS}회 종료를 막아 더 막지 않았습니다. 검사가 통과하기 전까지는 다시 막지 않습니다.`,
    );

    return;
  }

  writeOutput({
    decision: 'block',
    reason: buildFailureReason(failures, blockCount),
  });
};

const isReviewerRunning = (payload) =>
  Array.isArray(payload.background_tasks) &&
  payload.background_tasks.some(
    (task) => task?.type === 'subagent' && task?.agent_type === REVIEWER_AGENT,
  );

const decideReview = (payload, store, fingerprint, verdicts) => {
  const unknown = verdicts.filter(({ verdict }) => verdict === 'unknown');
  const unknownNote =
    unknown.length > 0
      ? ` 판정하지 못한 검사도 있습니다. ${describeUnknown(unknown)}.`
      : '';

  if (fingerprint === store.read('last-reviewed')) {
    if (unknown.length > 0) {
      warn(`판정하지 못한 검사가 있습니다. ${describeUnknown(unknown)}.`);
    }

    return;
  }

  if (!store.has('touched')) {
    if (store.read('unreviewed-notice') !== fingerprint) {
      store.write('unreviewed-notice', fingerprint);
      warn(
        `리뷰되지 않은 변경이 남아 있습니다. Claude가 파일을 바꾼 흔적이 없어 리뷰를 요청하지 않았습니다. 필요하면 reviewer에게 리뷰를 직접 요청해 주십시오.${unknownNote}`,
      );
    }

    return;
  }

  if (isReviewerRunning(payload)) {
    return;
  }

  const previous = readRecord(store, 'review-requests');
  const isSameFingerprint = previous.fingerprint === fingerprint;

  if (isSameFingerprint && previous.count === EXHAUSTED) {
    return;
  }

  const requestCount =
    (isSameFingerprint ? Number(previous.count) || 0 : 0) + 1;

  if (requestCount > MAX_REVIEW_REQUESTS) {
    store.write('review-requests', `${fingerprint} ${EXHAUSTED}`);
    store.remove('touched');
    warn(
      `리뷰가 수행되지 않았습니다. 같은 변경분에 리뷰를 ${MAX_REVIEW_REQUESTS}회 요청했지만 reviewer가 끝난 기록이 없어, 이 변경분에는 더 요청하지 않습니다. 필요하면 reviewer에게 리뷰를 직접 요청해 주십시오.${unknownNote}`,
    );

    return;
  }

  const isSaved = store.write(
    'review-requests',
    `${fingerprint} ${requestCount}`,
  );

  if (!isSaved) {
    warn(
      `리뷰 요청 기록을 남기지 못해 리뷰를 요청하지 않고 종료를 허용했습니다.${unknownNote}`,
    );

    return;
  }

  writeOutput({
    decision: 'block',
    reason: buildReviewReason(verdicts, unknown, requestCount),
    ...(unknown.length > 0
      ? {
          systemMessage: `[검증 하네스] 판정하지 못한 검사가 있습니다. ${describeUnknown(unknown)}.`,
        }
      : {}),
  });
};

const handleStop = (payload) => {
  const root = resolveGitRoot(payload);
  const git = createGit(root);
  const store = createStore(root);
  const changedPaths = attempt(() => listChangedPaths(git), null);

  if (changedPaths === null) {
    return;
  }

  const hasCodeChange = changedPaths.some((file) =>
    CODE_EXTENSIONS.includes(path.extname(file).toLowerCase()),
  );

  if (!hasCodeChange) {
    return;
  }

  const fingerprint = attempt(() => computeFingerprint(root, git), null);

  if (fingerprint === null) {
    warn('변경분의 지문을 계산하지 못해 검사와 리뷰 요청을 건너뛰었습니다.');

    return;
  }

  const scripts = CHECK_SCRIPTS.filter((script) => script in readScripts(root));

  if (fingerprint === store.read('passed')) {
    decideReview(
      payload,
      store,
      fingerprint,
      scripts.map((script) => ({ script, verdict: 'cached' })),
    );

    return;
  }

  const results = scripts.map((script) => runCheck(root, script));
  const failures = results.filter(({ verdict }) => verdict === 'fail');

  if (failures.length > 0) {
    handleFailures(store, fingerprint, failures);

    return;
  }

  store.remove('failures');

  const isAllPassed = results.every(({ verdict }) => verdict === 'pass');

  if (isAllPassed) {
    store.write('passed', fingerprint);
  }

  decideReview(payload, store, fingerprint, results);
};

const main = async () => {
  const input = await readStdin();
  const payload = attempt(() => JSON.parse(input), null);

  if (payload === null || typeof payload !== 'object') {
    return;
  }

  if (mode === 'touched') {
    recordTouched(payload);

    return;
  }

  if (mode === 'reviewed') {
    recordReviewed(payload);

    return;
  }

  handleStop(payload);
};

main().catch(() => {});
