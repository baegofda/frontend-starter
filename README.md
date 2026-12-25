# frontend-starter

새 프로젝트를 시작할 때 쓰는 프론트엔드 템플릿입니다. 저장소 설정에서 Template repository를 켜 두고, "Use this template"으로 새 저장소를 만들어 사용합니다.

## 포함된 것

- Vite, React 19, TypeScript 6 (react-ts 템플릿 기반)
- React Router 데이터 모드(`createBrowserRouter`) (`src/routes.tsx`에 라우트 정의, 홈 페이지와 없는 경로용 페이지 예시)
- Tailwind CSS 4 (`@tailwindcss/vite` 플러그인)와 `clsx`
- TanStack Query 5 (`src/lib/queryClient.ts`의 `QueryClient`를 `App.tsx`에서 연결, devtools 제외)
- Vitest와 Testing Library (jsdom 환경, 홈 페이지 렌더 예시 테스트)
- ESLint 10 flat config (`eslint.config.js`)
- Prettier 설정과 import 정렬, Tailwind 클래스 정렬 플러그인 (`prettier.config.js`)
- 프론트엔드 규칙 문서 (`.frontend-rules/`)
- Claude Code용 설정 (`CLAUDE.md`, `.claude/rules`, 팀 에이전트, 검증 하네스)
- pnpm 버전 고정(`packageManager`)과 Node 버전 파일(`.nvmrc`)

## 시작 방법

1. "Use this template"으로 새 저장소를 만들고 로컬에 clone합니다.
2. `package.json`의 `name`을 프로젝트 이름으로 바꾸고, `index.html`의 `<title>`과 `README.md`, `CLAUDE.md`의 제목도 같은 이름으로 바꿉니다.
3. Node 버전을 `.nvmrc`에 맞추고(`nvm use`), pnpm을 준비합니다(`corepack enable`).
4. 의존성을 설치하고 개발 서버를 실행합니다.

```bash
pnpm install
pnpm dev
```

Claude Code로 작업한다면 문서 검사 플러그인을 설치합니다. 설치하지 않아도 개발 서버와 검사 스크립트는 그대로 동작합니다.

```bash
claude plugin marketplace add baegofda/sagwan
claude plugin install sagwan@sagwan --scope project
```

## 폴더 구조

```text
src/
  main.tsx           진입점
  App.tsx            QueryClientProvider와 RouterProvider 연결
  routes.tsx         라우트 정의
  index.css          Tailwind 불러오기
  pages/             페이지 컴포넌트와 테스트
  lib/queryClient.ts QueryClient 인스턴스
  test/setup.ts      테스트 setup
```

## 명령어

| 명령어              | 설명                                   |
| ------------------- | -------------------------------------- |
| `pnpm dev`          | 개발 서버를 실행합니다.                |
| `pnpm build`        | 타입 검사 후 프로덕션 빌드를 만듭니다. |
| `pnpm preview`      | 빌드 결과물을 미리 봅니다.             |
| `pnpm lint`         | ESLint로 검사합니다.                   |
| `pnpm format`       | Prettier로 파일을 정리합니다.          |
| `pnpm format:check` | Prettier 규칙 위반을 검사합니다.       |
| `pnpm typecheck`    | TypeScript 타입 검사를 실행합니다.     |
| `pnpm test`         | 테스트를 한 번 실행합니다.             |
| `pnpm test:watch`   | 테스트를 감시 모드로 실행합니다.       |

## 설정 참고

- ESLint는 설정 파일(`*.config.*`)을 검사 대상에서 제외합니다.
- `react-hooks/set-state-in-effect`, `jsx-a11y`의 일부 규칙은 error가 아닌 warn으로 설정돼 있습니다.
- React 버전은 `eslint.config.js`의 `settings.react.version`에 직접 적습니다. React 메이저 버전을 바꾸면 이 값도 함께 바꿉니다.
- Prettier의 import 정렬은 외부 라이브러리, `@/` 경로, 상대 경로 순서로 정렬하고 그룹 사이에 빈 줄을 넣습니다. `@/` 경로 별칭은 `tsconfig.app.json`의 `paths`와 `vite.config.ts`의 `resolve.tsconfigPaths`로 설정돼 있고, `@/`는 `src/`를 가리킵니다.
- `prettier-plugin-tailwindcss`는 `prettier.config.js`의 `tailwindStylesheet`로 `src/index.css`를 읽어 Tailwind 4 기준으로 클래스를 정렬합니다. `clsx` 안의 클래스도 정렬합니다.
- Vitest 설정은 `vite.config.ts`의 `test` 필드에 있고, 테스트 setup은 `src/test/setup.ts`입니다. 전역 API 대신 `vitest`에서 `describe`, `it`, `expect`를 직접 import합니다.
- TypeScript는 `typescript-eslint`가 지원하는 6.0 버전대로 고정했습니다.

## 규칙 문서

코드 작성 규칙은 `.frontend-rules/`에 있고, `.claude/rules/frontend`가 이 폴더를 가리키는 심볼릭 링크입니다. Claude Code는 `.claude/rules/` 아래의 문서를 세션을 시작할 때 읽습니다.

| 파일             | 설명                                    |
| ---------------- | --------------------------------------- |
| `a11y.md`        | 접근성 규칙                             |
| `code-style.md`  | 코드 스타일링 컨벤션                    |
| `css.md`         | React와 Tailwind CSS 기반 CSS 컨벤션    |
| `declaration.md` | 로직 작성에 쓰는 JavaScript 문법과 구조 |
| `html.md`        | HTML 태그 사용 가이드라인               |
| `import.md`      | import 규칙                             |
| `naming.md`      | 네이밍 규칙                             |
| `react-jsx.md`   | React 프로젝트 진행과 JSX 문법 컨벤션   |
| `storybook.md`   | Storybook 규칙                          |
| `syntax.md`      | 문법과 구조 규칙                        |
| `typescript.md`  | TypeScript 코드 작성 컨벤션             |

## 문서 작성 규칙

문서를 쓰는 규칙은 개발 규칙과 따로 `.claude/rules/writing.md`에 있고, 사관(sagwan) 0.1.0의 규칙을 따릅니다. 확인한 것만 적고, 받은 요구와 직접 정한 내용을 섞지 않으며, 번호만 가리키는 참조와 메타 문장을 넣지 않습니다. 확인하지 못한 내용은 작업 보고에 "미확인"으로 알립니다. 한국어 문서는 처음부터 습니다체로 다듬어 쓰고, 이 문체는 `.sagwan.json`에 정해 두었습니다. `.claude/rules/writing.md`도 세션을 시작할 때 읽히며, 문체를 뺀 내용 규칙은 대화에도 적용됩니다. `.md` 파일을 고치면 사관 플러그인의 훅이 어긋나 보이는 줄을 알려 줍니다. 플러그인은 `.claude/settings.json`에 등록해 두었고, 저장소를 받은 뒤 `claude plugin marketplace add baegofda/sagwan`으로 마켓플레이스를 추가하고 `claude plugin install sagwan@sagwan --scope project`로 설치해야 훅이 돕니다.

## Claude Code 팀 에이전트

실제 팀처럼 역할을 나눈 서브에이전트가 `.claude/agents/`에 있습니다. 메인 세션이 지휘자가 되어 요청을 나눠 맡기고, 기획자와 디자이너, 리뷰어, QA, 작성자는 보고한 뒤 사용자의 결정을 기다립니다.

| 에이전트    | 역할     | 모델              | 결과물                                             |
| ----------- | -------- | ----------------- | -------------------------------------------------- |
| `planner`   | 기획자   | opus, effort high | `docs/spec.md`, 작업 계획, 확인할 질문             |
| `designer`  | 디자이너 | sonnet            | `docs/design.md`의 설계와 토큰 정의                |
| `developer` | 개발자   | 세션 모델을 따름  | 코드와 테스트, 바꾼 파일과 검사 결과 보고          |
| `reviewer`  | 리뷰어   | opus, effort high | 번호 붙은 지적 목록과 승인 또는 반려 판정          |
| `qa`        | QA       | sonnet            | 완료 기준별 판정, 번호 붙은 결함 목록, 추가 테스트 |
| `writer`    | 작성자   | sonnet            | `README.md`처럼 담당이 정해지지 않은 문서          |

`effort`를 적지 않은 에이전트는 세션과 같은 모델일 때만 세션에서 고른 effort를 따릅니다. 세션 설정과 관계없이 깊이를 보장하려는 역할에는 정의 파일에 `effort`를 직접 적습니다.

역할별로 고칠 수 있는 파일의 범위는 각 정의 파일의 지시문으로 정해 두었습니다. `reviewer`만 Bash 가드로 강제하고, 나머지 역할의 범위는 강제하지 않습니다. 언제 어떤 역할을 거치는지는 `CLAUDE.md`의 "팀 구성"에 있습니다. 프로젝트에 맞게 역할을 더하거나 빼려면 정의 파일과 `CLAUDE.md`의 표를 함께 고칩니다.

## Claude Code 검증 하네스

Claude Code가 작업을 마치는 시점에 자동 검사를 강제하고, 리뷰 에이전트가 변경된 코드를 다시 확인하게 합니다. 무엇을 고치고 언제 커밋할지는 사용자가 정합니다.

### 흐름

1. **도구 사용 흔적**: Claude나 서브에이전트가 `Edit`, `Write`, `NotebookEdit`, `Bash`를 쓰면 `PostToolUse` 훅(`verify-on-stop.mjs touched`)이 `.claude/.cache/touched` 표지를 남깁니다. git을 부르지 않고 파일 하나만 쓰며, 출력은 내지 않습니다. `Bash`는 조회만 하는 명령에도 표지를 남기므로, 이 표지는 "파일을 썼다"가 아니라 "Claude가 파일을 바꿀 수 있는 도구를 썼다"는 뜻입니다. 사용자가 손으로 고친 뒤 Claude가 `git status`만 실행해도 검사와 리뷰 요청이 걸릴 수 있습니다.
2. **검사 게이트**: Claude가 응답을 끝내려고 하면 Stop 훅이 변경분의 지문을 계산합니다. 지문이 마지막으로 검사를 통과한 지문(`passed`)과 같으면 검사를 건너뜁니다. 다르면 `package.json`의 `typecheck`, `lint`, `format:check`, `test`를 이 순서로 `pnpm -s <script>`로 실행합니다. 첫 실패에서 멈추지 않고 모두 돌립니다. 실패가 있고 도구 사용 흔적이 있으면 종료를 막고 실패한 검사와 검사별 출력 앞부분 50줄을 Claude에게 돌려줍니다.
3. **리뷰 요청**: 검사가 통과하고 아직 리뷰가 끝나지 않은 변경분이면, 도구 사용 흔적이 있을 때 종료를 막고 검사별 판정을 담아 `reviewer` 서브에이전트에 검토를 맡기라고 지시합니다. Claude는 이 판정을 reviewer에 그대로 넘기고, reviewer는 통과한 검사를 다시 돌리지 않습니다.
4. **리뷰 완료 기록**: reviewer가 끝나면 `SubagentStop` 훅(`verify-on-stop.mjs reviewed`, matcher `^reviewer$`)이 마지막 응답에 `## 지적`이나 `지적 사항이 없습니다`가 있는지 봅니다. 있으면 그 시점의 지문을 `last-reviewed`에 쓰고, 도구 사용 흔적과 리뷰 요청 기록을 지웁니다. 사용자가 직접 reviewer를 부른 경우도 같은 경로로 기록됩니다. auto 모드에서는 서브에이전트가 보고를 `SubagentHandback` 도구로 전달하고 마지막 응답에는 보고가 담기지 않습니다. 그래서 `PostToolUse` 훅(matcher `SubagentHandback`)도 같은 `reviewed` 모드를 불러, 그 도구에 담긴 보고에서 표지를 찾습니다.
5. **판정에 따른 다음 단계**: reviewer는 지적 목록 뒤에 판정을 적습니다. `[P1]` 지적이 있으면 반려이고, Claude는 `[P1]`만 `developer`에 넘겨 고치게 한 뒤 다시 마칩니다. 지문이 달라졌으므로 훅이 검사와 리뷰 요청을 다시 합니다. 이 자동 수정과 재리뷰는 한 작업에서 2회까지입니다. 판정이 승인이면 Claude는 `qa`에 완료 기준 확인을 맡깁니다. 이 단계는 훅이 강제하지 않고, 훅의 리뷰 요청 문구와 `CLAUDE.md`의 규칙으로 안내합니다.
6. **사용자 결정**: `[P2]`, `[P3]`, `[Q]` 지적과 QA의 결함은 자동으로 고치지 않습니다. Claude는 번호 붙은 목록을 요약하지 않고 그대로 보고한 뒤 멈추고, 사용자가 "1, 3번 진행"처럼 고른 것만 고칩니다. 커밋과 푸시는 사용자가 명시적으로 요청할 때만 합니다.

### 파일

| 파일                               | 역할                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/settings.json`            | `PostToolUse`(matcher `Edit\|Write\|NotebookEdit\|Bash`, 10초), `PostToolUse`(matcher `SubagentHandback`, 30초), `SubagentStop`(matcher `^reviewer$`, 30초), `Stop`(600초) 훅을 등록하고, `git commit`과 `git push`를 `permissions.ask`에 넣습니다. 사관 마켓플레이스(`baegofda/sagwan`)를 `extraKnownMarketplaces`에, `sagwan@sagwan`을 `enabledPlugins`에 등록합니다. |
| `.claude/hooks/verify-on-stop.mjs` | 인자에 따라 도구 사용 흔적 기록(`touched`), 리뷰 완료 기록(`reviewed`), 검사 게이트와 리뷰 요청(인자 없음)을 맡습니다. Node 내장 모듈만 씁니다.                                                                                                                                                                                                                         |
| `.claude/hooks/reviewer-guard.mjs` | reviewer의 Bash 명령을 실행 전에 검사해 파일을 바꾸는 명령을 막는 `PreToolUse` 가드입니다.                                                                                                                                                                                                                                                                              |
| `.claude/hooks/jsconfig.json`      | ESLint의 `parserOptions.projectService`가 훅 스크립트를 찾을 수 있게 하는 범위 설정입니다. 루트 `tsconfig`에 넣지 않으려고 훅 폴더에 따로 둡니다.                                                                                                                                                                                                                       |
| `.sagwan.json`                     | 사관 플러그인의 문서 검사 훅이 읽는 설정입니다. `style`을 `습니다체`로 정해 해요체로 보이는 어미를 짚게 합니다. 훅은 `.md` 파일을 `Edit`이나 `Write`로 고칠 때 돌고, 어긋나 보이는 줄(em dash, 중간점, 해요체로 보이는 어미, 명사형 종결, 번호만 가리키는 참조)을 Claude에게 알려 줍니다. 문서를 고치지는 않습니다.                                                     |
| `.claude/agents/reviewer.md`       | 읽기 전용 리뷰 에이전트입니다. frontmatter의 `hooks`로 가드를 겁니다. 전달받은 검사 판정을 쓰고, `.frontend-rules/`와 요구사항 문서에 대조하고, 바뀐 심볼의 호출처까지 확인한 뒤 `[P1]`, `[P2]`, `[P3]`, `[Q]` 태그와 번호가 붙은 지적 목록을 돌려줍니다.                                                                                                               |
| `.claude/.cache/`                  | 훅이 쓰는 상태 파일입니다. `.gitignore`에 들어 있습니다.                                                                                                                                                                                                                                                                                                                |
| `CLAUDE.md`의 "검증 흐름"          | Claude가 훅의 지시를 어떻게 따를지 적어 둔 규칙입니다.                                                                                                                                                                                                                                                                                                                  |

상태 파일은 모두 세션과 무관하게 저장소마다 하나씩 둡니다.

| 파일                | 내용                                               | 쓰는 곳                                    | 지우는 곳                          |
| ------------------- | -------------------------------------------------- | ------------------------------------------ | ---------------------------------- |
| `touched`           | 도구 사용 흔적 표지(기록 시각)                     | `touched` 모드                             | `reviewed` 모드, 리뷰 요청 소진 시 |
| `passed`            | 마지막으로 검사를 모두 통과한 지문                 | Stop에서 모든 검사가 통과했을 때           | 지우지 않고 덮어씁니다             |
| `failures`          | 직전에 막은 실패 지문과 누적 차단 횟수             | Stop에서 실패로 막을 때와 상한을 넘겼을 때 | Stop에서 실패가 없을 때            |
| `review-requests`   | 리뷰를 요청한 지문과 요청 횟수, 또는 `exhausted`   | Stop에서 리뷰를 요청할 때와 소진됐을 때    | `reviewed` 모드                    |
| `last-reviewed`     | reviewer가 마지막으로 끝났을 때의 지문             | `reviewed` 모드                            | 지우지 않고 덮어씁니다             |
| `unreviewed-notice` | 도구 사용 흔적 없이 리뷰되지 않은 변경을 알린 지문 | Stop                                       | 지우지 않고 덮어씁니다             |

지문은 `git diff --binary HEAD`(커밋이 없는 저장소에서는 빈 트리와의 diff)에 추적하지 않는 파일의 경로와 내용을 더한 sha256입니다. `.claude/.cache/` 아래 파일은 지문과 변경 판정에서 뺍니다. 저장소 루트는 훅 입력의 `cwd`에서 `git rev-parse --show-toplevel`로 구하고, 실패하면 `CLAUDE_PROJECT_DIR`, 그다음 현재 디렉터리를 씁니다. 그래서 worktree로 들어간 세션은 그 worktree를 검사합니다. `touched` 모드는 git을 부르지 않으려고 `cwd`에서 위로 올라가며 `.git`이 있는 디렉터리를 찾습니다.

### Stop 훅의 판단 순서

1. 입력 JSON을 해석하지 못하면 통과합니다.
2. `git status`를 실행할 수 없거나, 바뀐 파일 가운데 `.ts`, `.tsx`, `.mts`, `.cts`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.css`, `.json`, `.html` 파일이 하나도 없으면 통과합니다. 이름을 바꾼 파일은 원래 경로와 새 경로를 모두 봅니다.
3. 지문을 계산하지 못하면 검사와 리뷰 요청을 건너뛰고, 그 사실을 경고(`systemMessage`)로 보여 준 뒤 통과합니다.
4. 지문이 `passed`와 같으면 검사를 돌리지 않고 리뷰를 판단하는 단계로 갑니다. 이때 리뷰 요청 문구의 판정은 "이전에 통과한 기록"으로 표시됩니다.
5. 검사를 돌립니다.
   - 실패가 있는데 `touched`가 없으면 막지 않고 경고만 보여 줍니다.
   - 실패 지문이 `failures`에 마지막으로 기록한 지문과 같으면(막힌 뒤 Claude가 고치지 않고 보고만 한 경우) 막지 않고 경고만 보여 줍니다.
   - 지문이 다르면 차단 횟수를 올려 막습니다. 누적 3회를 넘으면 막지 않고 경고만 보여 줍니다. 이 기록은 검사가 통과할 때만 지워지므로, 상한에 닿은 뒤 Stop을 반복해도 다시 1회부터 막지 않습니다.
   - 실패가 없으면 `failures`를 지우고, 모든 검사가 통과했을 때만 `passed`를 씁니다. 판정하지 못한 검사가 있으면 `passed`를 쓰지 않아 다음 Stop에서 다시 검사합니다.
6. 리뷰를 판단합니다.
   - 지문이 `last-reviewed`와 같으면 통과합니다.
   - `touched`가 없으면 리뷰를 요청하지 않고, "리뷰되지 않은 변경이 남아 있다"는 경고를 지문당 한 번만 보여 줍니다.
   - 입력의 `background_tasks`에 `type`이 `subagent`이고 `agent_type`이 `reviewer`인 작업이 있으면 횟수를 올리지 않고 통과합니다.
   - 같은 지문에 리뷰를 2회 요청할 때까지는 막고 요청합니다. 그다음 Stop에서는 `exhausted`를 기록하고 "리뷰가 수행되지 않았다"는 경고를 한 번 보여 준 뒤, 같은 지문에서는 더 요청하지 않습니다.
7. 상태 파일 쓰기에 실패하면 막지 않고 경고만 보여 줍니다.

판정하지 못한 검사(실행 오류, 시간 초과, 출력 없는 실패, 시간 예산 부족)는 실패로 보고 막지 않습니다. 대신 리뷰 요청 문구 맨 앞에 어떤 검사를 왜 판정하지 못했는지 적어 사용자에게 그대로 보고하게 하고, 같은 내용을 경고로도 보여 줍니다.

Claude Code의 연속 차단 상한(8회)은 도구를 호출할 때마다 초기화되므로 이 하네스는 기대지 않고, 위의 기록으로 반복을 직접 끊습니다. `stop_hook_active` 값은 판단에 쓰지 않습니다.

### 시간 제한

`.claude/settings.json`의 Stop 훅 `timeout`은 600초입니다. 훅 안에서는 검사 전체에 쓰는 시간을 `TOTAL_BUDGET_MS`(420초)로 제한하고, 검사 하나는 `CHECK_TIMEOUT_MS`(180초)와 남은 예산 가운데 작은 값을 넘기면 멈춥니다. 남은 예산이 `MIN_CHECK_BUDGET_MS`(10초)보다 적으면 남은 검사는 실행하지 않고 판정 못 함으로 처리합니다. 예산을 `timeout`보다 충분히 작게 둬서 Claude Code가 훅을 취소하기 전에 훅이 스스로 결과를 낼 수 있게 합니다. 값을 늘릴 때는 `TOTAL_BUDGET_MS`가 `timeout`보다 작게 유지되도록 함께 고칩니다.

### reviewer 가드

`reviewer-guard.mjs`는 reviewer의 Bash 명령에서 다음을 막습니다.

- `git add`, `commit`, `push`, `checkout`, `restore`, `reset`, `clean`, `rm`, `mv`, `switch`, `merge`, `rebase`, `pull` 등 상태를 바꾸는 git 명령입니다. `git branch`, `tag`, `stash`, `config`, `worktree`는 조회 형태(`--show-current`, `--list`, `list`, `show`, `--get`, 인자 없는 `branch`와 `tag`)만 허용합니다. 인자 없는 `git stash`는 변경을 저장하므로 막습니다.
- `eslint`와 `prettier`의 `--fix`, `--write`, `prettier -w`입니다. 직접 실행, `pnpm exec`, `npx`, `pnpm lint --fix`처럼 스크립트에 넘긴 경우를 모두 봅니다. `grep -- "--fix"`처럼 다른 프로그램의 인자는 막지 않습니다.
- `pnpm format`, `pnpm install`, `pnpm add` 같은 파일이나 의존성을 바꾸는 패키지 명령입니다. `pnpm format:check`는 허용합니다.
- `rm`, `mv`, `cp`, `tee`, `touch`, `mkdir`, `sed -i`, `find -delete`와 파일로 쓰는 리다이렉션입니다. `2>&1`, `>/dev/null`은 허용합니다.
- `bash -c`, `sh -c`, `zsh -c`, `node -e`, `node --eval`, `python -c`, `python3 -c`처럼 문자열로 넘긴 코드입니다.

큰따옴표 안의 `$(...)`와 백틱 안쪽 명령도 같은 기준으로 검사합니다. 따옴표로 감싼 구분자의 heredoc(`<<'EOF'`) 본문은 검사하지 않고 건너뛰며, 따옴표 없는 구분자의 본문에 명령 치환이 있으면 막습니다. 따옴표나 heredoc이 닫히지 않은 명령, 해석할 수 없는 입력은 막습니다. 가드는 명령 문자열을 읽어 판단하므로 완전한 보안 경계가 아니며, 실수로 파일을 바꾸는 일을 막는 장치입니다.

### 프로젝트에 맞게 고칠 곳

- **검사 스크립트**: 훅은 `verify-on-stop.mjs`의 `CHECK_SCRIPTS` 목록 가운데 `package.json`에 있는 스크립트만 실행합니다. 검사를 더하거나 빼려면 이 목록과 `package.json`의 scripts를 함께 고칩니다. 검사가 오래 걸리면 위의 시간 제한 값을 함께 늘립니다.
- **코드 변경으로 보는 확장자**: `CODE_EXTENSIONS`에 있습니다. `.vue`, `.svelte`처럼 다른 파일을 쓰면 여기에 더합니다.
- **반복 상한**: 검사 실패 차단은 `MAX_FAILURE_BLOCKS`, 리뷰 요청은 `MAX_REVIEW_REQUESTS`에서 바꿉니다.
- **리뷰 기준**: `.claude/agents/reviewer.md`의 "볼 것"과 심각도 기준을 프로젝트 사정에 맞게 고칩니다. 요구사항 문서를 `docs/spec.md`가 아닌 곳에 둔다면 "절차"에서 요구사항 문서와 대조하는 단계의 경로도 바꿉니다. reviewer의 `name`을 바꾸면 `settings.json`의 `SubagentStop` matcher와 훅의 `REVIEWER_AGENT`도 함께 바꾸고, 보고 형식의 `## 지적` 제목을 바꾸면 `REVIEW_REPORT_MARKERS`도 바꿉니다.
- **가드 규칙**: 막을 명령은 `reviewer-guard.mjs`의 `WRITE_PROGRAMS`, `GIT_WRITE_COMMANDS`, `PACKAGE_WRITE_COMMANDS`, `EVAL_FLAGS`에 있습니다.
- **리뷰 다시 받기**: 같은 변경분으로 리뷰를 다시 받고 싶으면 Claude에게 "리뷰해줘"라고 요청합니다. 리뷰 요청이 소진된 변경분도 이렇게 직접 요청하면 됩니다.
- **신뢰 설정**: 프로젝트의 서브에이전트 frontmatter 훅은 폴더를 신뢰(workspace trust)한 뒤에만 실행됩니다. 신뢰하지 않은 상태에서는 reviewer가 가드 없이 실행됩니다.
