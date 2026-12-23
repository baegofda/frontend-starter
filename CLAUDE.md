# frontend-starter

Vite, React, TypeScript 기반 프론트엔드 템플릿입니다. React Router, Tailwind CSS, TanStack Query, Vitest가 포함돼 있고, 패키지 매니저는 pnpm입니다.

## 명령어

- `pnpm dev`: 개발 서버를 실행합니다.
- `pnpm build`: 타입 검사 후 프로덕션 빌드를 만듭니다.
- `pnpm lint`: ESLint를 실행합니다.
- `pnpm format`: Prettier로 파일을 정리합니다.
- `pnpm typecheck`: TypeScript 타입 검사를 실행합니다.
- `pnpm test`: Vitest를 한 번 실행합니다.

## 경로 별칭

`@/`는 `src/`를 가리킵니다.

## 규칙 문서

코드 작성 규칙은 `.frontend-rules/`에 있고, `.claude/rules`가 이 폴더를 가리키는 심볼릭 링크입니다. 코드를 작성하기 전에 관련 문서를 따릅니다.

## 작업 후 확인

코드를 수정한 뒤에는 `pnpm lint`, `pnpm typecheck`, `pnpm test`를 통과시킵니다.
