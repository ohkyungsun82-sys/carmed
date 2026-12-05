# carmd

친구들과 모이는 가장 쉬운 방법. carmd는 디스코드처럼 서버와 채널로 대화하는 커뮤니티 채팅 앱으로, **가입·로그인을 최대한 쉽게** 만드는 데 집중합니다 (소셜 원클릭, 3칸짜리 가입 폼, 가입 없는 손님 입장).

## 현재 화면
- `/` 랜딩 페이지
- `/login`, `/signup` 로그인 · 회원가입 (카카오/Google/GitHub 버튼, 이메일, 손님 입장)
- `/app` 채팅 앱 — 서버 전환, 채널, 메시지 전송, 이모지 반응, 음성 채널 참여, 멤버 목록, 서버 만들기

현재 계정과 메시지는 브라우저 안의 임시 데이터입니다. 실제 계정 · 데이터베이스 · 실시간 채팅은 [PLAN.md](PLAN.md)의 다음 단계에서 연결합니다.

## 기술
- React 19 + TypeScript + Vite, React Router
- 순수 CSS (`src/styles.css`)
- Netlify 배포 (SPA 리다이렉트는 `netlify.toml`)

## 로컬 실행
```bash
npm install
netlify dev --port 8889   # 또는 npm run dev
```

## 로드맵
1. 제품 화면 ✅ 2. Netlify Identity 계정 3. Netlify Database 데이터 모델 4. Netlify Server API 5. WebSocket 실시간 채팅 6. 첨부 · 프로필 · 음성 — 자세한 내용은 PLAN.md.
