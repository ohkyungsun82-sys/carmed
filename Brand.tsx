import { Link } from "react-router-dom";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="18" fill="var(--lime)" />
      <path d="M18 22h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H30l-8 7v-7h-4a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4z" fill="var(--ink)" />
      <circle cx="26" cy="33" r="3" fill="var(--lime)" />
      <circle cx="38" cy="33" r="3" fill="var(--lime)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="logo">
      <LogoMark />
      <span>carmd</span>
    </Link>
  );
}

export function Avatar({ name, color, size = 40, status }: { name: string; color: string; size?: number; status?: string }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>
      {name.slice(0, 1)}
      {status && <i className={`dot ${status}`} />}
    </span>
  );
}
