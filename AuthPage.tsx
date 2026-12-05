import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Logo } from "../components/Brand";
import { guestLogIn, logIn, signUp, socialLogIn, useUser } from "../lib/auth";

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const user = useUser();
  const [params] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) navigate("/app", { replace: true });
  }, [user, navigate]);

  const guestOnce = useRef(false);
  useEffect(() => {
    if (params.get("guest") === "1" && !guestOnce.current) {
      guestOnce.current = true;
      run("guest", guestLogIn);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key);
    setError("");
    try {
      await fn();
    } catch {
      setError("문제가 생겼어요. 다시 시도해 주세요.");
      setBusy(null);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (isSignup && name.trim().length < 2) return setError("이름은 2글자 이상 입력해 주세요.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("이메일 형식을 확인해 주세요.");
    if (password.length < 6) return setError("비밀번호는 6자 이상이면 돼요.");
    run("email", () => (isSignup ? signUp(name, email, password) : logIn(email, password)));
  }

  const strength = Math.min(3, Math.floor(password.length / 4) + (/[^a-zA-Z]/.test(password) ? 1 : 0));

  return (
    <div className="auth">
      <div className="auth-side">
        <Logo />
        <div className="auth-side-copy">
          <h2>{isSignup ? "어서 오세요! 👋" : "다시 만나서 반가워요!"}</h2>
          <p>{isSignup ? "필요한 건 딱 세 가지. 나머지는 나중에 천천히 해도 돼요." : "친구들이 기다리고 있어요. 바로 대화로 돌아가세요."}</p>
          <ul>
            <li>✓ 이메일 인증 없이 바로 시작</li>
            <li>✓ 소셜 계정으로 원클릭 로그인</li>
            <li>✓ 가입 없이 손님으로 둘러보기</li>
          </ul>
        </div>
        <div className="auth-quote">
          “가입 버튼 누르고 정신 차려보니 이미 채팅하고 있었어요.”
          <span>— 서연, 주말 드라이브 클럽</span>
        </div>
      </div>

      <main className="auth-main">
        <div className="auth-card">
          <div className="tabs">
            <Link className={!isSignup ? "on" : ""} to="/login">로그인</Link>
            <Link className={isSignup ? "on" : ""} to="/signup">회원가입</Link>
          </div>

          <div className="socials">
            <button className="social kakao" disabled={!!busy} onClick={() => run("kakao", () => socialLogIn("kakao"))}>
              <span>💬</span> {busy === "kakao" ? "연결 중…" : "카카오로 계속하기"}
            </button>
            <div className="social-row">
              <button className="social" disabled={!!busy} onClick={() => run("google", () => socialLogIn("google"))}>
                <span className="g">G</span> {busy === "google" ? "연결 중…" : "Google"}
              </button>
              <button className="social" disabled={!!busy} onClick={() => run("github", () => socialLogIn("github"))}>
                <span>⌥</span> {busy === "github" ? "연결 중…" : "GitHub"}
              </button>
            </div>
          </div>

          <div className="divider"><span>또는 이메일로</span></div>

          <form onSubmit={submit} noValidate>
            {isSignup && (
              <label>
                이름
                <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="친구들이 부를 이름" autoComplete="nickname" />
              </label>
            )}
            <label>
              이메일
              <input autoFocus={!isSignup} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
            </label>
            <label>
              <span className="label-row">
                비밀번호
                {!isSignup && <a href="#" onClick={(e) => { e.preventDefault(); setError("비밀번호 재설정은 곧 지원돼요!"); }}>잊으셨나요?</a>}
              </span>
              <span className="pw">
                <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6자 이상" autoComplete={isSignup ? "new-password" : "current-password"} />
                <button type="button" onClick={() => setShow(!show)} aria-label="비밀번호 보기">{show ? "숨기기" : "보기"}</button>
              </span>
              {isSignup && password && (
                <span className={`meter s${strength}`}><i /><i /><i /><em>{["약해요", "괜찮아요", "좋아요", "아주 좋아요"][strength]}</em></span>
              )}
            </label>
            {error && <p className="error">{error}</p>}
            <button className="btn primary lg block" disabled={!!busy}>
              {busy === "email" ? "잠시만요…" : isSignup ? "가입하고 바로 시작" : "로그인"}
            </button>
          </form>

          <button className="guest" disabled={!!busy} onClick={() => run("guest", guestLogIn)}>
            {busy === "guest" ? "입장 중…" : "가입 없이 손님으로 들어가기 →"}
          </button>

          <p className="switch">
            {isSignup ? <>이미 계정이 있나요? <Link to="/login">로그인</Link></> : <>처음이신가요? <Link to="/signup">3초 만에 가입</Link></>}
          </p>
        </div>
      </main>
    </div>
  );
}
