import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Avatar, LogoMark } from "../components/Brand";
import { logOut, useUser, getSupabase } from "../lib/auth";
import { createRoom, getRoomInviteLink, joinRoom, listMessages, listRooms, parseRoomCode, sendMessage, type Room, type RoomMessage } from "../lib/rooms";

type ModalMode = "create" | "join" | "invite";
const time = (value: string) => new Date(value).toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" });

export default function ChatApp() {
  const user = useUser()!;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [modal, setModal] = useState<ModalMode | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [drawer, setDrawer] = useState(false);
  const joinedInvite = useRef("");
  const endRef = useRef<HTMLDivElement>(null);
  const inviteCode = searchParams.get("invite") ?? "";
  const room = rooms.find((item) => item.id === selectedId) ?? null;

  async function refreshRooms() {
    const data = await listRooms();
    setRooms(data);
    return data;
  }

  useEffect(() => {
    let active = true;
    listRooms()
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "방 목록을 불러오지 못했어요.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!inviteCode || joinedInvite.current === inviteCode) return;
    joinedInvite.current = inviteCode;
    setBusy(true);
    setError("");
    joinRoom(inviteCode)
      .then(async (joined) => {
        await refreshRooms();
        setSelectedId(joined.id);
        setSearchParams({}, { replace: true });
      })
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : "초대 링크에 참여하지 못했어요.");
        setSearchParams({}, { replace: true });
      })
      .finally(() => setBusy(false));
  }, [inviteCode, setSearchParams]);

  useEffect(() => {
    if (!room) {
      setMessages([]);
      return;
    }

    let active = true;
    setMessages([]);
    const client = getSupabase();
    const channel = client
      .channel(`room:${room.id}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `room_id=eq.${room.id}`,
      }, (payload) => {
        const incoming = payload.new as RoomMessage;
        if (active) setMessages((current) => current.some((message) => message.id === incoming.id)
          ? current
          : [...current, incoming]);
      })
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" && active) setError("실시간 연결에 실패했어요. 네트워크와 Supabase 설정을 확인해 주세요.");
      });

    listMessages(room.id)
      .then((data) => {
        if (active) setMessages((current) => {
          const byId = new Map(data.map((message) => [message.id, message]));
          current.forEach((message) => byId.set(message.id, message));
          return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at));
        });
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "메시지를 불러오지 못했어요.");
      });

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [room?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function createNewRoom(name: string) {
    setBusy(true);
    setError("");
    try {
      const created = await createRoom(name);
      setRooms((current) => [created, ...current.filter((item) => item.id !== created.id)]);
      setSelectedId(created.id);
      setModal(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "방을 만들지 못했어요.");
    } finally {
      setBusy(false);
    }
  }

  async function joinExistingRoom(value: string) {
    const code = parseRoomCode(value);
    if (!code) {
      setError("초대 코드 또는 초대 링크를 입력해 주세요.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const joined = await joinRoom(code);
      setRooms((current) => [joined, ...current.filter((item) => item.id !== joined.id)]);
      setSelectedId(joined.id);
      setModal(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "방에 참여하지 못했어요.");
    } finally {
      setBusy(false);
    }
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!room || !draft.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const sent = await sendMessage(room.id, user.id, draft);
      setMessages((current) => current.some((message) => message.id === sent.id) ? current : [...current, sent]);
      setDraft("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "메시지를 보내지 못했어요.");
    } finally {
      setBusy(false);
    }
  }

  async function copyInvite(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setError("");
    } catch {
      setError("클립보드에 복사할 수 없어요. 초대 링크를 직접 선택해 복사해 주세요.");
    }
  }

  async function exit() {
    try {
      await logOut();
      navigate("/", { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "로그아웃하지 못했어요.");
    }
  }

  function openModal(mode: ModalMode) {
    setError("");
    setModal(mode);
  }

  return (
    <div className={`app ${drawer ? "drawer-open" : ""}`}>
      <aside className="rail">
        <button className="rail-home" title="홈" onClick={() => navigate("/")}><LogoMark size={44} /></button>
        <span className="rail-sep" />
        {rooms.map((item) => (
          <button key={item.id} title={item.name} className={`rail-item ${item.id === selectedId ? "active" : ""}`} onClick={() => setSelectedId(item.id)}>
            {item.name.slice(0, 2)}
          </button>
        ))}
        <button className="rail-item add" title="방 만들기" onClick={() => openModal("create")}>+</button>
      </aside>

      <aside className="channels">
        <header className="server-head">내 방 <span>⌄</span></header>
        <div className="channel-list room-nav">
          <button className="room-action" onClick={() => openModal("create")}>＋ 방 만들기</button>
          <button className="room-action" onClick={() => openModal("join")}>↗ 초대 코드로 들어가기</button>
          {rooms.length > 0 && <h5>참여 중인 방</h5>}
          {rooms.map((item) => (
            <button key={item.id} className={`room-link ${item.id === selectedId ? "on" : ""}`} onClick={() => { setSelectedId(item.id); setDrawer(false); }}>
              <span>#</span>{item.name}
            </button>
          ))}
        </div>
        <footer className="me">
          <Avatar name={user.nickname} color={user.color} size={34} status="online" />
          <div className="me-name"><b>{user.nickname}</b><span>{user.guest ? "손님 모드" : user.name}</span></div>
          <button title="로그아웃" onClick={() => void exit()}>⎋</button>
        </footer>
      </aside>

      <main className="chat room-chat">
        <header className="chat-head">
          <button className="hamburger" onClick={() => setDrawer(!drawer)} aria-label="방 목록 열기">☰</button>
          <span className="hash">#</span>
          <b>{room?.name ?? "carmd"}</b>
          {room && <button className="invite-button" onClick={() => openModal("invite")}>초대하기</button>}
        </header>

          {error && !modal && <p className="error room-error" role="alert">{error}</p>}
        {loading || busy && !room ? (
          <div className="room-empty"><span className="room-empty-icon">⌛</span><h2>잠시만요…</h2></div>
        ) : room ? (
          <>
            <div className="messages">
              <div className="channel-intro">
                <span className="big-hash">#</span>
                <h2>{room.name}</h2>
                <p>이 방에 참여한 사람들과 실시간으로 대화해요.</p>
              </div>
              {messages.length === 0 && <p className="room-first-message">첫 메시지를 보내 대화를 시작해 보세요.</p>}
              {messages.map((message) => (
                <article key={message.id} className="msg">
                  <Avatar name={message.nickname} color={message.user_id === user.id ? user.color : "#5b8cff"} />
                  <div className="msg-body">
                    <div className="msg-meta">
                      <b>{message.nickname}</b>
                      {message.name !== message.nickname && <span className="message-real-name">{message.name}</span>}
                      <time>{time(message.created_at)}</time>
                    </div>
                    <p>{message.content}</p>
                  </div>
                </article>
              ))}
              <div ref={endRef} />
            </div>
            <form className="composer" onSubmit={send}>
              <input maxLength={4000} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`${room.name}에 메시지 보내기`} />
              <button className="send" disabled={!draft.trim() || busy}>전송</button>
            </form>
          </>
        ) : (
          <div className="room-empty">
            <span className="room-empty-icon">✦</span>
            <h2>{rooms.length ? "대화할 방을 선택해 주세요" : "아직 참여한 방이 없어요"}</h2>
            <p>{rooms.length ? "왼쪽 목록에서 방을 열거나 새로운 방에 참여해 보세요." : "직접 방을 만들거나 친구가 보낸 초대 코드·링크로 들어와 보세요."}</p>
            {!rooms.length && (
              <div className="room-empty-actions">
                <button className="btn primary lg" onClick={() => openModal("create")}>방 만들기</button>
                <button className="btn outline lg" onClick={() => openModal("join")}>방 들어가기</button>
              </div>
            )}
          </div>
        )}
      </main>

      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}
      {modal && (
        <RoomModal
          mode={modal}
          room={room}
          busy={busy}
          error={error}
          onClose={() => setModal(null)}
          onCreate={createNewRoom}
          onJoin={joinExistingRoom}
          onCopy={copyInvite}
        />
      )}
    </div>
  );
}

function RoomModal({ mode, room, busy, error, onClose, onCreate, onJoin, onCopy }: {
  mode: ModalMode;
  room: Room | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onCreate: (name: string) => void;
  onJoin: (value: string) => void;
  onCopy: (value: string) => void;
}) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const link = room ? getRoomInviteLink(room) : "";

  return (
    <div className="modal-wrap" onClick={onClose}>
      <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={(event) => {
        event.preventDefault();
        if (mode === "create" && name.trim()) void onCreate(name.trim());
        if (mode === "join" && code.trim()) void onJoin(code);
      }}>
        {mode === "create" && (
          <>
            <h3>새 방 만들기</h3>
            <p>친구와 함께할 방을 만들고 초대 링크를 공유해 보세요.</p>
            <label>방 이름<input autoFocus minLength={2} maxLength={40} value={name} onChange={(event) => setName(event.target.value)} placeholder="예: 주말 게임 모임" /></label>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={onClose}>취소</button>
              <button className="btn primary" disabled={name.trim().length < 2 || busy}>{busy ? "만드는 중…" : "방 만들기"}</button>
            </div>
          </>
        )}
        {mode === "join" && (
          <>
            <h3>초대로 방 들어가기</h3>
            <p>친구에게 받은 초대 코드나 링크를 붙여 넣으세요.</p>
            <label>초대 코드 또는 링크<input autoFocus value={code} onChange={(event) => setCode(event.target.value)} placeholder="초대 코드 또는 https://…/app?invite=…" /></label>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={onClose}>취소</button>
              <button className="btn primary" disabled={!code.trim() || busy}>{busy ? "참여 중…" : "방 들어가기"}</button>
            </div>
          </>
        )}
        {mode === "invite" && room && (
          <>
            <h3>{room.name} 초대하기</h3>
            <p>아래 초대 코드나 링크를 친구에게 보내세요.</p>
            <label>초대 코드<span className="copy-field"><input readOnly value={room.invite_code} /><button type="button" className="btn outline" onClick={() => void onCopy(room.invite_code)}>복사</button></span></label>
            <label>초대 링크<span className="copy-field"><input readOnly value={link} /><button type="button" className="btn outline" onClick={() => void onCopy(link)}>복사</button></span></label>
            <div className="modal-actions"><button type="button" className="btn primary" onClick={onClose}>완료</button></div>
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </form>
    </div>
  );
}
