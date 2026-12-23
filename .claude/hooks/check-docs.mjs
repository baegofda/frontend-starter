import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const RULE_DOC = '.claude/rules/writing.md';
const SKIPPED_PREFIXES = [
  '.frontend-rules/',
  '.claude/rules/',
  'node_modules/',
  'dist/',
];
const MAX_FINDINGS = 20;
const CHECKS = [
  { label: 'em dash', pattern: /—/ },
  { label: '중간점', pattern: /·/ },
  {
    label: '해요체로 보이는 어미',
    pattern: /(?<!필|중|개|수|주|소|강)요[.!?](\s|$)|[가-힣]죠[.!?](\s|$)/,
  },
  {
    label: '명사형 종결',
    pattern: /([가-힣](함|됨|임)|있음|없음|완료|예정)\.(\s|$)/,
  },
  {
    label: '번호만 가리키는 참조',
    pattern:
      /가정\s?[A-Z]?\d+|\d+장(에 있|을 참고|을 참조| 참고| 참조|\])|[A-Z]\d+[을를] 따릅/,
  },
];

const readStdin = async () => {
  const chunks = [];

  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString('utf-8');
};

const parse = (input) => {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
};

const readText = (file) => {
  try {
    return readFileSync(file, 'utf-8');
  } catch {
    return null;
  }
};

const stripCode = (line) => line.replace(/`[^`]*`/g, '');

const collectFindings = (text) => {
  const findings = [];
  let isInCodeBlock = false;

  text.split('\n').forEach((rawLine, index) => {
    if (rawLine.trimStart().startsWith('```')) {
      isInCodeBlock = !isInCodeBlock;

      return;
    }

    if (isInCodeBlock) {
      return;
    }

    const line = stripCode(rawLine);

    CHECKS.forEach(({ label, pattern }) => {
      if (pattern.test(line)) {
        findings.push(`${index + 1}번째 줄: ${label}`);
      }
    });
  });

  return findings;
};

const main = async () => {
  const payload = parse(await readStdin());
  const filePath = payload?.tool_input?.file_path;

  if (typeof filePath !== 'string' || !filePath.endsWith('.md')) {
    return;
  }

  const root = process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd();
  const relativePath = path.relative(root, path.resolve(root, filePath));
  const isOutside = relativePath.startsWith('..');
  const isSkipped = SKIPPED_PREFIXES.some((prefix) =>
    relativePath.startsWith(prefix),
  );

  if (isOutside || isSkipped) {
    return;
  }

  const text = readText(path.resolve(root, filePath));

  if (text === null) {
    return;
  }

  const findings = collectFindings(text);

  if (findings.length === 0) {
    return;
  }

  const shown = findings.slice(0, MAX_FINDINGS);
  const restCount = findings.length - shown.length;
  const rest = restCount > 0 ? [`그 밖에 ${restCount}건이 더 있습니다.`] : [];

  process.stderr.write(
    [
      `[문서 규칙] ${relativePath}에서 ${RULE_DOC}에 어긋나 보이는 곳을 찾았습니다.`,
      ...shown,
      ...rest,
      '패턴으로 찾은 것이라 잘못 짚은 줄이 있을 수 있습니다. 실제로 어긋난 줄만 고치고, 메타 문장과 요구의 출처 구분은 직접 점검합니다.',
    ].join('\n'),
  );
  process.exitCode = 2;
};

main().catch(() => {});
