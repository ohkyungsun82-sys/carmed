import { useSyncExternalStore } from "react";
import { createClient, type SupabaseClient, type User as SupabaseUser } from "@supabase/supabase-js";

export interface User {
  id: string;
  name: string;
  nickname: string;
  email?: string;
  color: string;
  guest?: boolean;
}

interface AuthState {
  user: User | null;
  ready: boolean;
  error: string;
}

const PROFILE_DRAFT_KEY = "carmd:oauth-profile";
const palette = ["#ff7a59", "#5b8cff", "#3ddc97", "#c084fc", "#f2c94c", "#fb7185"];
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const configured = Boolean(supabaseUrl && supabaseKey);
const supabase: SupabaseClient | null = configured ? createClient(supabaseUrl, supabaseKey) : null;

let state: AuthState = { user: null, ready: !configured, error: "" };
const listeners = new Set<() => void>();

function publish(next: Partial<AuthState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function colorFor(seed: string) {
  return palette[[...seed].reduce((sum, character) => sum + character.charCodeAt(0), 0) % palette.length];
}

function toUser(authUser: SupabaseUser): User {
  const metadata = authUser.user_metadata ?? {};
  const name = typeof metadata.name === "string" && metadata.name.trim()
    ? metadata.name.trim()
    : authUser.email?.split("@")[0] || "친구";
  return {
    id: authUser.id,
    name,
    nickname: typeof metadata.nickname === "string" && metadata.nickname.trim()
      ? metadata.nickname.trim()
      : name,
    email: authUser.email,
    color: colorFor(authUser.id),
    guest: authUser.is_anonymous,
  };
}

export function getSupabase() {
  if (!supabase) {
    throw new Error("Supabase 설정이 필요해요. .env 파일의 프로젝트 URL과 공개 키를 확인해 주세요.");
  }
  return supabase;
}

if (supabase) {
  supabase.auth.onAuthStateChange((_event, session) => {
    publish({ user: session?.user ? toUser(session.user) : null, error: "" });
  });
  void supabase.auth.getSession().then(({ data, error }) => {
    if (error) publish({ ready: true, error: error.message });
    else publish({ ready: true, user: data.session?.user ? toUser(data.session.user) : null });
  });
}

export function isSupabaseConfigured() {
  return configured;
}

export function safeAppRedirect(value?: string | null) {
  return value?.startsWith("/app") && !value.startsWith("//") ? value : "/app";
}

export function useUser() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state.user,
    () => null,
  );
}

export function useAuthState() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => ({ user: null, ready: true, error: "" }),
  );
}

export async function signUp(name: string, nickname: string, email: string, password: string, nextPath: string) {
  const client = getSupabase();
  localStorage.setItem(PROFILE_DRAFT_KEY, JSON.stringify({
    name: name.trim(),
    nickname: nickname.trim(),
    nextPath: safeAppRedirect(nextPath),
  }));
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: { name: name.trim(), nickname: nickname.trim() },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  if (error) {
    localStorage.removeItem(PROFILE_DRAFT_KEY);
    throw error;
  }
  if (data.session && data.user) {
    localStorage.removeItem(PROFILE_DRAFT_KEY);
    publish({ user: toUser(data.user) });
  }
  else throw new Error("가입 확인 메일을 보냈어요. 메일의 링크를 눌러 가입을 완료해 주세요.");
}

export async function logIn(email: string, password: string) {
  const { data, error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
  publish({ user: toUser(data.user) });
}

export async function socialLogIn(provider: "google" | "kakao", name: string, nickname: string, nextPath: string) {
  const client = getSupabase();
  localStorage.setItem(PROFILE_DRAFT_KEY, JSON.stringify({
    name: name.trim(),
    nickname: nickname.trim(),
    nextPath: safeAppRedirect(nextPath),
  }));
  const { error } = await client.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) {
    localStorage.removeItem(PROFILE_DRAFT_KEY);
    throw error;
  }
}

export async function completeOAuthProfile() {
  const client = getSupabase();
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (!data.session) throw new Error("로그인 정보를 확인할 수 없어요. 다시 로그인해 주세요.");

  const draft = localStorage.getItem(PROFILE_DRAFT_KEY);
  if (draft) {
    const profile: { name: string; nickname: string; nextPath?: string } = JSON.parse(draft);
    const { data: updated, error: updateError } = await client.auth.updateUser({
      data: { name: profile.name, nickname: profile.nickname },
    });
    if (updateError) throw updateError;
    localStorage.removeItem(PROFILE_DRAFT_KEY);
    publish({ user: toUser(updated.user) });
    return safeAppRedirect(profile.nextPath);
  } else {
    publish({ user: toUser(data.session.user) });
    return "/app";
  }
}

export async function guestLogIn() {
  const client = getSupabase();
  const guestName = `손님${Math.floor(1000 + Math.random() * 9000)}`;
  const { data, error } = await client.auth.signInAnonymously({
    options: { data: { name: guestName, nickname: guestName } },
  });
  if (error) throw error;
  if (!data.user) throw new Error("손님 계정을 만들지 못했어요.");
  publish({ user: toUser(data.user) });
}

export async function logOut() {
  const { error } = await getSupabase().auth.signOut();
  if (error) throw error;
  publish({ user: null });
}
