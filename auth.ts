// Stubbed auth for the first milestone. Session lives in localStorage.
// A later milestone replaces this module with Netlify Identity (see PLAN.md).
import { useSyncExternalStore } from "react";

export interface User {
  name: string;
  email?: string;
  color: string;
  guest?: boolean;
}

const KEY = "carmd:user";
const listeners = new Set<() => void>();
const palette = ["#ff7a59", "#5b8cff", "#3ddc97", "#c084fc", "#f2c94c", "#fb7185"];

function read(): User | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

let current: User | null = typeof window !== "undefined" ? read() : null;

function set(user: User | null) {
  current = user;
  if (user) localStorage.setItem(KEY, JSON.stringify(user));
  else localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

const pick = (seed: string) => palette[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length];
const delay = () => new Promise((r) => setTimeout(r, 450));

export async function signUp(name: string, email: string, _password: string) {
  await delay();
  set({ name: name.trim(), email, color: pick(email) });
}

export async function logIn(email: string, _password: string) {
  await delay();
  const name = email.split("@")[0] || "친구";
  set({ name, email, color: pick(email) });
}

export async function socialLogIn(provider: "google" | "github" | "kakao") {
  await delay();
  const names = { google: "구글 사용자", github: "깃허브 사용자", kakao: "카카오 사용자" };
  set({ name: names[provider], color: pick(provider) });
}

export async function guestLogIn() {
  await delay();
  const n = Math.floor(1000 + Math.random() * 9000);
  set({ name: `손님${n}`, color: pick(String(n)), guest: true });
}

export function logOut() {
  set(null);
}

export function useUser() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => null,
  );
}
