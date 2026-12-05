# carmd 로드맵

carmd는 가입과 로그인이 아주 쉬운 커뮤니티 채팅 앱입니다(서버 · 채널 · 메시지 · 음성 채널). 큰 제품이라 먼저 눈으로 보고 클릭할 수 있는 화면부터 만들었고, 아래 순서대로 실제 기능을 연결합니다.

## 1. 제품 화면 ✅ (완료)
- 랜딩 페이지 (`/`), 로그인 (`/login`), 회원가입 (`/signup`), 채팅 앱 (`/app`)
- 소셜 버튼 · 이메일 · 손님 입장 흐름, 서버 레일, 채널 목록, 메시지/반응, 멤버 목록, 서버 만들기 모달
- 데이터는 `src/data/fixtures.ts`, 인증은 `src/lib/auth.ts`의 임시 구현

## 2. 실제 계정 (Netlify Identity)
- `src/lib/auth.ts`를 `@netlify/identity`로 교체 (이메일 가입/로그인, 비밀번호 재설정)
- Google / GitHub OAuth 연결, 카카오는 별도 OAuth 공급자 검토
- 손님 계정 → 정식 계정 전환 흐름

## 3. 데이터 모델 (Netlify Database + Drizzle)
- 테이블: users(프로필), servers, server_members(역할), channels, messages, reactions
- `db/schema.ts` 정의, 픽스처를 시드 데이터로 이전

## 4. API (Netlify Server)
- `netlify/server/index.ts`에 서버 · 채널 · 메시지 CRUD 엔드포인트
- 서버 초대 링크 생성/수락, 권한 체크

## 5. 실시간 채팅
- Netlify Server WebSocket으로 메시지 · 반응 · 접속 상태(presence) 실시간 전송
- 타이핑 표시, 읽지 않음/멘션 카운트

## 6. 부가 기능
- 이미지/파일 첨부 (Netlify Blobs + Image CDN)
- 프로필 편집, 알림 설정, 검색
- 음성 채널(WebRTC) 실제 연결
