import { getSupabase } from "./auth";

export interface Room {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
}

export interface RoomMessage {
  id: string;
  room_id: string;
  user_id: string;
  name: string;
  nickname: string;
  content: string;
  created_at: string;
}

export async function listRooms(): Promise<Room[]> {
  const client = getSupabase();
  const { data: memberships, error: membershipsError } = await client
    .from("room_members")
    .select("room_id");
  if (membershipsError) throw membershipsError;
  const roomIds = (memberships ?? []).map((membership) => membership.room_id);
  if (!roomIds.length) return [];

  const { data, error } = await client
    .from("rooms")
    .select("id, name, invite_code, created_at")
    .in("id", roomIds)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Room[];
}

async function loadRoom(id: string): Promise<Room> {
  const { data, error } = await getSupabase()
    .from("rooms")
    .select("id, name, invite_code, created_at")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as Room;
}

export async function createRoom(name: string): Promise<Room> {
  const { data, error } = await getSupabase().rpc("create_room", { room_name: name.trim() });
  if (error) throw error;
  return loadRoom(data as string);
}

export async function joinRoom(code: string): Promise<Room> {
  const { data, error } = await getSupabase().rpc("join_room_by_code", { join_code: code.trim() });
  if (error) throw error;
  return loadRoom(data as string);
}

export async function listMessages(roomId: string): Promise<RoomMessage[]> {
  const { data, error } = await getSupabase()
    .from("messages")
    .select("id, room_id, user_id, name, nickname, content, created_at")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data ?? []) as RoomMessage[];
}

export async function sendMessage(roomId: string, userId: string, content: string) {
  const { data, error } = await getSupabase()
    .from("messages")
    .insert({ room_id: roomId, user_id: userId, content: content.trim() })
    .select("id, room_id, user_id, name, nickname, content, created_at")
    .single();
  if (error) throw error;
  return data as RoomMessage;
}

export function getRoomInviteLink(room: Room) {
  const url = new URL("/app", window.location.origin);
  url.searchParams.set("invite", room.invite_code);
  return url.toString();
}

export function parseRoomCode(value: string) {
  const input = value.trim();
  if (!input) return "";
  try {
    const url = new URL(input);
    const queryCode = url.searchParams.get("invite");
    const pathCode = url.pathname.match(/\/invite\/([^/]+)/)?.[1];
    return (queryCode || pathCode || "").trim().toUpperCase();
  } catch {
    return input.toUpperCase();
  }
}
