import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { completeOAuthProfile, safeAppRedirect } from "../lib/auth";

export default function OAuthCallback() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const providerError = params.get("error_description");
    if (providerError) {
      setError(providerError);
      return;
    }
    completeOAuthProfile()
      .then((nextPath) => navigate(safeAppRedirect(nextPath), { replace: true }))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "소셜 로그인에 실패했어요."));
  }, [navigate, params]);

  return (
    <main className="callback-page">
      {error ? (
        <div className="callback-card">
          <h1>로그인을 완료하지 못했어요</h1>
          <p className="error">{error}</p>
          <Link className="btn primary" to="/login">로그인 화면으로</Link>
        </div>
      ) : (
        <div className="callback-card"><span className="room-empty-icon">⌛</span><h1>로그인 확인 중…</h1></div>
      )}
    </main>
  );
}
