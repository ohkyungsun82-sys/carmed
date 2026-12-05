# carmd 로드맵

carmd는 가입과 로그인이 쉬운 커뮤니티 채팅 앱입니다. 화면 목업을 실제 계정, 공유 방, 실시간 채팅으로 연결합니다.

## 1. 제품 화면 ✅
- 랜딩, 로그인/회원가입, 채팅 UI

## 2. 실제 계정 ✅
- Supabase Auth 이메일 가입/로그인
- Google 및 Kakao OAuth, 표시 이름과 별명 저장
- Supabase 익명 로그인으로 손님 입장

## 3. 공유 방과 데이터 ✅
- Supabase Postgres 방·멤버·메시지 테이블 및 RLS
- 새 방 생성, 초대 코드/링크 발급 및 참여

## 4. 실시간 채팅 ✅
- Supabase Realtime으로 메시지 수신
- 참여 중인 방에서 메시지 저장 및 조회

## 다음 작업
- 프로필 편집 및 계정 연결
- 방 멤버/권한 관리, 초대 코드 재발급
- 파일 첨부, 알림, 음성 채널(WebRTC)

OAuth 제공자 및 Supabase 프로젝트 설정은 [README.md](README.md)를 참고하세요.
