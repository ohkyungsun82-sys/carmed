# carmd

카카오·Google·이메일로 로그인해 친구와 방을 만들고 실시간으로 대화하는 커뮤니티 채팅 앱입니다. 가입할 때 표시할 이름과 별명을 정할 수 있고, 초대 코드나 링크로 방에 참여할 수 있습니다.

## Supabase 설정

실제 로그인과 공유 방을 사용하려면 Supabase 프로젝트가 필요합니다.

1. Supabase 프로젝트를 만들고 `supabase/schema.sql`을 SQL Editor에서 한 번 실행합니다.
2. Authentication의 Google, Kakao 공급자를 활성화하고 각 제공자의 OAuth 설정에 Supabase가 안내하는 callback URL을 등록합니다.
3. Authentication의 URL Configuration에 로컬 주소 `http://localhost:5173/auth/callback`과 배포된 사이트의 `/auth/callback`을 허용 주소로 추가합니다.
4. 손님 입장을 사용할 경우 Authentication 설정에서 Anonymous Sign-ins를 활성화합니다.
5. `.env.example`을 `.env`로 복사한 뒤 Supabase Project URL과 publishable/anon key를 입력합니다.

Google/Kakao OAuth 앱 생성과 공급자 비밀 키 등록은 각 제공자 콘솔 및 Supabase Dashboard에서 완료해야 합니다. 비밀 키는 브라우저 코드나 `.env` 공개 변수에 넣지 마세요. 프로젝트 설정이 없으면 로그인 버튼은 실제 로그인을 시작하지 않고 설정 안내 오류를 표시합니다.

## 실행

```bash
npm install
npm run dev
npm run build
```

`/login`, `/signup`은 이메일 및 OAuth 로그인, `/app`은 로그인 후 방 목록과 채팅 화면입니다. 새 방을 만들면 코드와 초대 링크가 발급되며, 방 메시지는 Supabase Realtime으로 전달됩니다.

## Cloudflare Workers 배포

프로젝트는 Wrangler를 사용해 Vite 정적 파일을 Cloudflare Workers Static Assets로 배포합니다. Cloudflare의 Git 배포 설정은 다음과 같이 지정합니다.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Preview command: `npx wrangler dev`

로컬에서는 `npx wrangler login`으로 인증한 뒤 `npm run build`와 `npm run deploy`를 실행합니다. `wrangler.jsonc`가 `dist` 폴더와 SPA 경로 fallback을 설정합니다.

Supabase를 연결할 때는 Cloudflare 빌드 환경 변수에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 설정해야 합니다. Vite가 빌드 시 이 값을 클라이언트 코드에 포함하므로, 브라우저에 공개 가능한 Supabase URL과 anon/publishable key만 사용하고 service role key는 절대 설정하지 마세요. Google·Kakao OAuth의 허용 callback URL 및 Supabase redirect URL에도 배포된 Workers 도메인의 `/auth/callback` 주소를 추가합니다.

## 기술

- React 19, TypeScript, Vite, React Router
- Supabase Auth, Postgres (RLS), Realtime
- Cloudflare Workers Static Assets (`wrangler.jsonc`)
