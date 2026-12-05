import { Link } from "react-router-dom";
import { Logo } from "../components/Brand";
import { useUser } from "../lib/auth";

const features = [
  { icon: "💬", title: "실시간 채팅", body: "같은 방에 참여한 친구와 새 메시지를 실시간으로 주고받아요." },
  { icon: "🏠", title: "원하는 방 만들기", body: "모임마다 방을 만들고 이름과 별명을 정해 편하게 대화해요." },
  { icon: "🔗", title: "초대 링크와 코드", body: "링크를 보내거나 초대 코드를 공유해 친구를 방에 초대해요." },
  { icon: "🔐", title: "실제 계정 로그인", body: "카카오, Google 또는 이메일 계정으로 안전하게 로그인해요." },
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
          <span className="pill">● 친구들과 실시간으로 연결되는 채팅</span>
          <h1>
            친구들과 모이는<br />
            <em>가장 쉬운</em> 방법.
          </h1>
          <p>
            carmd는 방을 만들고 초대 링크를 공유해 친구들과 바로 대화하는 채팅 공간이에요.
            카카오나 Google 계정으로 로그인하고, 나만의 이름과 별명을 정해 보세요.
          </p>
          <div className="hero-actions">
            <Link className="btn primary lg" to={user ? "/app" : "/signup"}>
              {user ? "내 방으로 가기" : "무료로 시작하기"}
            </Link>
            {!user && <Link className="btn outline lg" to="/login?guest=1">손님으로 둘러보기</Link>}
          </div>
        </div>

        <div className="hero-art">
          <div className="mock">
            <div className="mock-rail">
              <span className="r active">+</span>
              <span className="r plus">+</span>
            </div>
            <div className="mock-chat">
              <div className="mock-head">내 방</div>
              <div className="mock-empty">
                <span>✦</span>
                <b>아직 참여한 방이 없어요</b>
                <p>새 방을 만들거나 초대 링크로 들어오세요.</p>
                <div><i>＋ 방 만들기</i><i>↗ 초대로 들어가기</i></div>
              </div>
            </div>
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
          <li><b>1</b><div><h4>이름 정하기</h4><p>표시할 이름과 별명을 직접 선택해요.</p></div></li>
          <li><b>2</b><div><h4>방 만들기</h4><p>새 방을 만들거나 받은 초대 코드로 들어가요.</p></div></li>
          <li><b>3</b><div><h4>친구 초대하기</h4><p>링크를 공유하고 실시간으로 대화해요.</p></div></li>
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
