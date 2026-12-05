import { Link } from "react-router-dom";
import { Avatar, Logo } from "../components/Brand";
import { useUser } from "../lib/auth";

const features = [
  { icon: "⚡", title: "3초 가입", body: "이름, 이메일, 비밀번호만. 귀찮으면 손님으로 바로 들어와도 돼요." },
  { icon: "🏠", title: "우리만의 서버", body: "동호회, 스터디, 게임 파티까지. 주제별 채널로 대화를 깔끔하게 나눠요." },
  { icon: "🎙️", title: "음성 채널", body: "채널에 들어가기만 하면 대화 시작. 초대도, 통화 버튼도 필요 없어요." },
  { icon: "😄", title: "반응과 멘션", body: "이모지 반응과 @멘션으로 빠르고 재밌게 소통해요." },
];

export default function Landing() {
  const user = useUser();
  return (
    <div className="landing">
      <header className="nav">
        <Logo />
        <nav>
          <a href="#features">기능</a>
          <a href="#how">시작하기</a>
        </nav>
        <div className="nav-cta">
          {user ? (
            <Link className="btn primary" to="/app">앱 열기 →</Link>
          ) : (
            <>
              <Link className="btn ghost" to="/login">로그인</Link>
              <Link className="btn primary" to="/signup">무료로 시작</Link>
            </>
          )}
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="pill">● 지금 1,204명이 대화 중</span>
          <h1>
            친구들과 모이는<br />
            <em>가장 쉬운</em> 방법.
          </h1>
          <p>
            carmd는 가입부터 첫 메시지까지 10초면 충분한 커뮤니티 채팅 공간이에요.
            서버를 만들고, 채널을 열고, 바로 떠들기 시작하세요.
          </p>
          <div className="hero-actions">
            <Link className="btn primary lg" to={user ? "/app" : "/signup"}>
              {user ? "대화하러 가기" : "3초 만에 가입하기"}
            </Link>
            {!user && <Link className="btn outline lg" to="/login?guest=1">손님으로 둘러보기</Link>}
          </div>
          <div className="social-proof">
            <div className="stack">
              {["#ff7a59", "#5b8cff", "#3ddc97", "#c084fc"].map((c, i) => (
                <Avatar key={c} name={"하도서지"[i]} color={c} size={32} />
              ))}
            </div>
            <span>신용카드 필요 없음 · 평생 무료</span>
          </div>
        </div>

        <div className="hero-art" aria-hidden>
          <div className="mock">
            <div className="mock-rail">
              <span className="r active">주드</span>
              <span className="r" style={{ background: "#5b8cff" }}>개발</span>
              <span className="r" style={{ background: "#c084fc" }}>🎮</span>
              <span className="r plus">+</span>
            </div>
            <div className="mock-chat">
              <div className="mock-head"># 일반</div>
              <Bubble name="도윤" color="#5b8cff" text="다들 토요일 드라이브 오시죠? 🚗" />
              <Bubble name="서연" color="#f2c94c" text="당연하죠! 커피는 제가 쏩니다 ☕" />
              <Bubble name="지우" color="#c084fc" text="방금 가입했어요 👋 반가워요!" />
              <div className="mock-input">메시지 보내기…</div>
            </div>
          </div>
          <div className="float-card">
            <b>✨ 가입 완료!</b>
            <span>걸린 시간: 2.8초</span>
          </div>
        </div>
      </section>

      <section id="features" className="features">
        {features.map((f) => (
          <article key={f.title}>
            <span className="f-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </article>
        ))}
      </section>

      <section id="how" className="how">
        <h2>시작은 정말 간단해요</h2>
        <ol>
          <li><b>1</b><div><h4>가입하기</h4><p>이메일 한 번, 또는 소셜 계정 클릭 한 번.</p></div></li>
          <li><b>2</b><div><h4>서버 들어가기</h4><p>초대 링크를 누르거나 직접 서버를 만들어요.</p></div></li>
          <li><b>3</b><div><h4>인사하기</h4><p>#일반 채널에 👋 하나면 끝.</p></div></li>
        </ol>
        <Link className="btn primary lg" to={user ? "/app" : "/signup"}>지금 시작하기</Link>
      </section>

      <footer className="foot">
        <Logo />
        <span>© 2026 carmd. 함께라서 더 즐거운 대화.</span>
      </footer>
    </div>
  );
}

function Bubble({ name, color, text }: { name: string; color: string; text: string }) {
  return (
    <div className="mock-msg">
      <Avatar name={name} color={color} size={30} />
      <div>
        <b style={{ color }}>{name}</b>
        <p>{text}</p>
      </div>
    </div>
  );
}
