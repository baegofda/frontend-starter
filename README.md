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
- Claude Code용 설정 (`CLAUDE.md`, `.claude/rules` 심볼릭 링크)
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

`.frontend-rules/`에 있고, `.claude/rules`가 이 폴더를 가리킵니다.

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
