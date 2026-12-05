import type { FormEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, LogoMark } from "../components/Brand";
import { findMember, members, servers as seedServers, voiceOccupants, type Channel, type Message, type Server } from "../data/fixtures";
import { logOut, useUser } from "../lib/auth";

const QUICK = ["👍", "😂", "❤️", "🔥", "👋"];
const now = () => new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" });
const ME = "me";

export default function ChatApp() {
  const user = useUser()!;
  const navigate = useNavigate();
  const [servers, setServers] = useState<Server[]>(() => structuredClone(seedServers));
  const [serverId, setServerId] = useState(servers[0].id);
  const server = servers.find((s) => s.id === serverId)!;
  const firstText = (s: Server) => s.categories.flatMap((c) => c.channels).find((c) => c.kind === "text")!.id;
  const [channelId, setChannelId] = useState("ch3");
  const [voice, setVoice] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [showMembers, setShowMembers] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(false);
  const [muted, setMuted] = useState(false);
  const [welcome, setWelcome] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  const channel = useMemo<Channel>(
    () => server.categories.flatMap((c) => c.channels).find((c) => c.id === channelId) ?? server.categories[0].channels[0],
    [server, channelId],
  );

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [channel.messages.length, channelId]);

  const author = (id: string) =>
    id === ME ? { name: user.name, color: user.color, role: user.guest ? "손님" : "멤버" } : findMember(id)!;

  function update(fn: (ch: Channel) => void) {
    setServers((prev) => {
      const next = structuredClone(prev);
      const ch = next.find((s) => s.id === serverId)!.categories.flatMap((c) => c.channels).find((c) => c.id === channel.id)!;
      fn(ch);
      return next;
    });
  }

  function send(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    update((ch) => ch.messages.push({ id: crypto.randomUUID(), authorId: ME, content: text, time: now() }));
    setDraft("");
    setWelcome(false);
  }

  function react(msg: Message, emoji: string) {
    update((ch) => {
      const m = ch.messages.find((x) => x.id === msg.id)!;
      m.reactions ??= [];
      const r = m.reactions.find((x) => x.emoji === emoji);
      if (!r) m.reactions.push({ emoji, count: 1, mine: true });
      else if (r.mine) { r.count--; r.mine = false; if (!r.count) m.reactions = m.reactions.filter((x) => x !== r); }
      else { r.count++; r.mine = true; }
    });
  }

  function pickServer(s: Server) {
    setServerId(s.id);
    setChannelId(firstText(s));
    setServers((prev) => prev.map((x) => (x.id === s.id ? { ...x, mentions: 0 } : x)));
  }

  function pickChannel(c: Channel) {
    if (c.kind === "voice") return setVoice(voice === c.id ? null : c.id);
    setChannelId(c.id);
    setDrawer(false);
    setServers((prev) => {
      const next = structuredClone(prev);
      next.find((s) => s.id === serverId)!.categories.forEach((cat) => cat.channels.forEach((ch) => ch.id === c.id && (ch.unread = false)));
      return next;
    });
  }

  function createServer(name: string) {
    const id = crypto.randomUUID();
    const chId = crypto.randomUUID();
    const s: Server = {
      id, name, short: name.slice(0, 2), color: user.color, memberIds: ["m7"],
      categories: [{ id: crypto.randomUUID(), name: "채팅", channels: [{ id: chId, name: "일반", kind: "text", topic: `${name}에 오신 걸 환영해요!`, messages: [
        { id: crypto.randomUUID(), authorId: "m7", time: now(), content: `🎉 "${name}" 서버가 만들어졌어요! 친구를 초대해 보세요.` },
      ] }] }],
    };
    setServers((p) => [...p, s]);
    setServerId(id);
    setChannelId(chId);
    setModal(false);
  }

  const serverMembers = members.filter((m) => server.memberIds.includes(m.id));
  const online = serverMembers.filter((m) => m.status !== "offline");
  const offline = serverMembers.filter((m) => m.status === "offline");
  const voiceChannel = voice ? server.categories.flatMap((c) => c.channels).find((c) => c.id === voice) : null;

  return (
    <div className={`app ${drawer ? "drawer-open" : ""}`}>
      <aside className="rail">
        <button className="rail-home" title="홈" onClick={() => navigate("/")}><LogoMark size={44} /></button>
        <span className="rail-sep" />
        {servers.map((s) => (
          <button key={s.id} title={s.name} className={`rail-item ${s.id === serverId ? "active" : ""}`} style={{ background: s.color }} onClick={() => pickServer(s)}>
            {s.short}
            {!!s.mentions && <span className="badge">{s.mentions}</span>}
          </button>
        ))}
        <button className="rail-item add" title="서버 만들기" onClick={() => setModal(true)}>+</button>
      </aside>

      <aside className="channels">
        <header className="server-head">{server.name}<span>⌄</span></header>
        <div className="channel-list">
          {server.categories.map((cat) => (
            <div key={cat.id} className="cat">
              <h5>› {cat.name}</h5>
              {cat.channels.map((c) => (
                <div key={c.id}>
                  <button
                    className={`ch ${c.kind === "text" && c.id === channel.id ? "on" : ""} ${c.unread ? "unread" : ""} ${voice === c.id ? "in-voice" : ""}`}
                    onClick={() => pickChannel(c)}
                  >
                    <span className="ch-icon">{c.kind === "text" ? "#" : "🔊"}</span>
                    {c.name}
                  </button>
                  {c.kind === "voice" && (
                    <div className="voice-users">
                      {[...(voiceOccupants[c.id] ?? []).map((id) => findMember(id)!), ...(voice === c.id ? [{ id: ME, name: user.name, color: user.color }] : [])].map((m) => (
                        <span key={m.id}><Avatar name={m.name} color={m.color} size={20} /> {m.name}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {voiceChannel && (
          <div className="voice-bar">
            <div><b>● 음성 연결됨</b><span>{voiceChannel.name} / {server.name}</span></div>
            <button onClick={() => setVoice(null)} title="연결 끊기">✕</button>
          </div>
        )}

        <footer className="me">
          <Avatar name={user.name} color={user.color} size={34} status="online" />
          <div className="me-name"><b>{user.name}</b><span>{user.guest ? "손님 모드" : "온라인"}</span></div>
          <button title="마이크" className={muted ? "off" : ""} onClick={() => setMuted(!muted)}>{muted ? "🔇" : "🎙️"}</button>
          <button title="로그아웃" onClick={() => { navigate("/"); logOut(); }}>⎋</button>
        </footer>
      </aside>

      <main className="chat">
        <header className="chat-head">
          <button className="hamburger" onClick={() => setDrawer(!drawer)} aria-label="채널 열기">☰</button>
          <span className="hash">#</span>
          <b>{channel.name}</b>
          {channel.topic && <span className="topic">{channel.topic}</span>}
          <button className={`icon ${showMembers ? "on" : ""}`} onClick={() => setShowMembers(!showMembers)} title="멤버 목록">👥</button>
        </header>

        <div className="messages">
          <div className="channel-intro">
            <span className="big-hash">#</span>
            <h2>#{channel.name}에 오신 걸 환영해요!</h2>
            <p>#{channel.name} 채널의 시작이에요.</p>
          </div>
          {welcome && user.guest && (
            <div className="system-note">👋 손님으로 둘러보는 중이에요. <a href="/signup">가입</a>하면 이름과 대화가 저장돼요.</div>
          )}
          {channel.messages.map((m, i) => {
            const a = author(m.authorId);
            const grouped = i > 0 && channel.messages[i - 1].authorId === m.authorId;
            return (
              <article key={m.id} className={`msg ${grouped ? "grouped" : ""}`}>
                {grouped ? <span className="gutter">{m.time.replace(/^(오전|오후) /, "")}</span> : <Avatar name={a.name} color={a.color} />}
                <div className="msg-body">
                  {!grouped && (
                    <div className="msg-meta">
                      <b style={{ color: a.color }}>{a.name}</b>
                      {a.role === "봇" && <span className="bot-tag">BOT</span>}
                      <time>{m.time}</time>
                    </div>
                  )}
                  <p>{m.content}</p>
                  {!!m.reactions?.length && (
                    <div className="reactions">
                      {m.reactions.map((r) => (
                        <button key={r.emoji} className={r.mine ? "mine" : ""} onClick={() => react(m, r.emoji)}>{r.emoji} {r.count}</button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="msg-tools">
                  {QUICK.map((e) => <button key={e} onClick={() => react(m, e)}>{e}</button>)}
                </div>
              </article>
            );
          })}
          <div ref={endRef} />
        </div>

        <form className="composer" onSubmit={send}>
          <button type="button" className="plus" title="파일 첨부">＋</button>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`#${channel.name}에 메시지 보내기`} />
          <button type="button" className="emoji" onClick={() => setDraft((d) => d + "😄")} title="이모지">😄</button>
          <button className="send" disabled={!draft.trim()}>전송</button>
        </form>
      </main>

      {showMembers && (
        <aside className="members">
          <h5>온라인 — {online.length + 1}</h5>
          <MemberRow name={user.name} color={user.color} status="online" activity={user.guest ? "손님" : "나"} />
          {online.map((m) => <MemberRow key={m.id} {...m} bot={m.role === "봇"} />)}
          {!!offline.length && <h5>오프라인 — {offline.length}</h5>}
          {offline.map((m) => <MemberRow key={m.id} {...m} />)}
        </aside>
      )}

      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}
      {modal && <CreateServer onClose={() => setModal(false)} onCreate={createServer} defaultName={`${user.name}의 서버`} />}
    </div>
  );
}

function MemberRow({ name, color, status, activity, bot }: { name: string; color: string; status: string; activity?: string; bot?: boolean }) {
  return (
    <div className={`member ${status === "offline" ? "faded" : ""}`}>
      <Avatar name={name} color={color} size={34} status={status} />
      <div>
        <b style={{ color: status === "offline" ? undefined : color }}>{name}{bot && <span className="bot-tag">BOT</span>}</b>
        {activity && <span>{activity}</span>}
      </div>
    </div>
  );
}

function CreateServer({ onClose, onCreate, defaultName }: { onClose: () => void; onCreate: (n: string) => void; defaultName: string }) {
  const [name, setName] = useState(defaultName);
  return (
    <div className="modal-wrap" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (name.trim()) onCreate(name.trim()); }}>
        <h3>나만의 서버 만들기</h3>
        <p>서버는 친구들과 함께하는 공간이에요. 이름은 언제든 바꿀 수 있어요.</p>
        <div className="templates">
          {["🎮 게임", "📚 스터디", "🚗 동호회", "👪 친구"].map((t) => (
            <button type="button" key={t} onClick={() => setName(`${t.slice(3)} 모임`)}>{t}</button>
          ))}
        </div>
        <label>서버 이름<input autoFocus value={name} onChange={(e) => setName(e.target.value)} /></label>
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>취소</button>
          <button className="btn primary" disabled={!name.trim()}>만들기</button>
        </div>
      </form>
    </div>
  );
}
