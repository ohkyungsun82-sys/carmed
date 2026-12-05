import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Logo } from "../components/Brand";
import { guestLogIn, isSupabaseConfigured, logIn, safeAppRedirect, signUp, socialLogIn, useAuthState, useUser } from "../lib/auth";

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const user = useUser();
  const { error: sessionError } = useAuthState();
  const [params] = useSearchParams();
  const requestedPath = params.get("next");
  const nextPath = safeAppRedirect(requestedPath);
  const nextQuery = requestedPath ? `?${new URLSearchParams({ next: requestedPath })}` : "";
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) navigate(nextPath, { replace: true });
  }, [user, navigate, nextPath]);

  useEffect(() => {
    if (sessionError) setError(`로그인 세션을 확인하지 못했어요: ${sessionError}`);
  }, [sessionError]);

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
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "문제가 생겼어요. 다시 시도해 주세요.");
      setBusy(null);
    }
  }

  function startSocial(provider: "google" | "kakao") {
    if (name.trim().length < 2) return setError("이름은 2글자 이상 입력해 주세요.");
    if (nickname.trim().length < 2) return setError("별명은 2글자 이상 입력해 주세요.");
    return run(provider, () => socialLogIn(provider, name, nickname, nextPath));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (isSignup && name.trim().length < 2) return setError("이름은 2글자 이상 입력해 주세요.");
    if (isSignup && nickname.trim().length < 2) return setError("별명은 2글자 이상 입력해 주세요.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("이메일 형식을 확인해 주세요.");
    if (password.length < 6) return setError("비밀번호는 6자 이상이면 돼요.");
    run("email", () => (isSignup ? signUp(name, nickname, email, password, nextPath) : logIn(email, password)));
  }

  const strength = Math.min(3, Math.floor(password.length / 4) + (/[^a-zA-Z]/.test(password) ? 1 : 0));

  return (
    <div className="auth">
      <div className="auth-side">
        <Logo />
        <div className="auth-side-copy">
          <h2>{isSignup ? "어서 오세요! 👋" : "다시 만나서 반가워요!"}</h2>
          <p>{isSignup ? "이름과 별명을 정하고, 카카오·Google 또는 이메일로 가입해요." : "실제 계정으로 로그인하고 친구들과 대화를 이어가세요."}</p>
          <ul>
            <li>✓ 카카오 또는 Google 계정 연동</li>
            <li>✓ 이름과 별명은 직접 설정</li>
            <li>✓ 가입 없이 손님으로 둘러보기</li>
          </ul>
        </div>

        <div className="auth-quote">
          “방을 만들고 초대 링크만 보내면 바로 대화할 수 있어요.”
        </div>
      </div>

      <main className="auth-main">
        <div className="auth-card">
          <div className="tabs">
            <Link className={!isSignup ? "on" : ""} to={`/login${nextQuery}`}>로그인</Link>
            <Link className={isSignup ? "on" : ""} to={`/signup${nextQuery}`}>회원가입</Link>
          </div>

          {!isSupabaseConfigured() && (
            <p className="error">실제 로그인과 방을 연결하려면 Supabase URL과 공개 키 설정이 필요해요. 설정 방법은 README를 확인해 주세요.</p>
          )}

          <div className="profile-fields">
            <label>
              이름
              <input maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="이름을 입력해 주세요" autoComplete="name" />
            </label>
            <label>
              별명
              <input maxLength={40} value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="채팅에서 보일 별명" autoComplete="nickname" />
            </label>
            {!isSignup && <p>카카오·Google 로그인 시 이름과 별명을 계정 프로필에 저장해요.</p>}
          </div>

          <div className="socials">
            <button type="button" className="social kakao" disabled={!!busy} onClick={() => startSocial("kakao")}>
              <span>💬</span> {busy === "kakao" ? "연결 중…" : "카카오로 계속하기"}
            </button>
            <div className="social-row">
              <button type="button" className="social google" disabled={!!busy} onClick={() => startSocial("google")}>
                <span className="g">G</span> {busy === "google" ? "연결 중…" : "Google / Gmail"}
              </button>
            </div>
          </div>

          <div className="divider"><span>또는 이메일로</span></div>

          <form onSubmit={submit} noValidate>
            <label>
              이메일
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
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
            {isSignup ? <>이미 계정이 있나요? <Link to={`/login${nextQuery}`}>로그인</Link></> : <>처음이신가요? <Link to={`/signup${nextQuery}`}>무료로 가입</Link></>}
          </p>
        </div>
      </main>
    </div>
  );
}
