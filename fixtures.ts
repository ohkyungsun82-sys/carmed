// All stubbed product data lives here so a later milestone can swap in real persistence.

export type Status = "online" | "idle" | "dnd" | "offline";

export interface Member {
  id: string;
  name: string;
  tag: string;
  color: string;
  status: Status;
  role?: string;
  activity?: string;
}

export interface Message {
  id: string;
  authorId: string;
  content: string;
  time: string;
  reactions?: { emoji: string; count: number; mine?: boolean }[];
}

export interface Channel {
  id: string;
  name: string;
  kind: "text" | "voice";
  topic?: string;
  unread?: boolean;
  messages: Message[];
}

export interface Category {
  id: string;
  name: string;
  channels: Channel[];
}

export interface Server {
  id: string;
  name: string;
  short: string;
  color: string;
  categories: Category[];
  memberIds: string[];
  mentions?: number;
}

export const members: Member[] = [
  { id: "m1", name: "하늘", tag: "haneul", color: "#ff7a59", status: "online", role: "관리자", activity: "carmd 만드는 중" },
  { id: "m2", name: "도윤", tag: "doyoon", color: "#5b8cff", status: "online", role: "관리자", activity: "🎧 lo-fi 듣는 중" },
  { id: "m3", name: "서연", tag: "seoyeon", color: "#f2c94c", status: "idle", role: "멤버" },
  { id: "m4", name: "민준", tag: "minjun", color: "#3ddc97", status: "dnd", role: "멤버", activity: "집중 모드" },
  { id: "m5", name: "지우", tag: "jiwoo", color: "#c084fc", status: "online", role: "멤버", activity: "🎮 게임 중" },
  { id: "m6", name: "예린", tag: "yerin", color: "#fb7185", status: "offline", role: "멤버" },
  { id: "m7", name: "carmd 봇", tag: "bot", color: "#c6f432", status: "online", role: "봇", activity: "/도움말" },
];

export const servers: Server[] = [
  {
    id: "s1",
    name: "주말 드라이브 클럽",
    short: "주드",
    color: "#ff7a59",
    mentions: 2,
    memberIds: ["m1", "m2", "m3", "m4", "m5", "m6", "m7"],
    categories: [
      {
        id: "c1",
        name: "정보",
        channels: [
          {
            id: "ch1",
            name: "공지사항",
            kind: "text",
            topic: "클럽 공지와 일정을 확인하세요",
            messages: [
              { id: "a1", authorId: "m1", time: "오전 9:02", content: "🚗 이번 주 토요일 오전 7시, 양평 코스로 모입니다! 참석하실 분은 아래에 ✋ 남겨주세요." , reactions: [{ emoji: "✋", count: 9 }, { emoji: "🔥", count: 4 }] },
              { id: "a2", authorId: "m7", time: "오전 9:03", content: "일정이 캘린더에 등록되었어요. 하루 전에 알림을 보내드릴게요." },
            ],
          },
          { id: "ch2", name: "규칙", kind: "text", topic: "서로 존중해요", messages: [
            { id: "r1", authorId: "m2", time: "어제", content: "1. 서로 존중하기  2. 스팸 금지  3. 안전 운전 🙏" },
          ] },
        ],
      },
      {
        id: "c2",
        name: "채팅",
        channels: [
          {
            id: "ch3",
            name: "일반",
            kind: "text",
            topic: "아무 이야기나 자유롭게 💬",
            messages: [
              { id: "g1", authorId: "m2", time: "오후 1:14", content: "다들 점심 뭐 드셨어요?" },
              { id: "g2", authorId: "m3", time: "오후 1:15", content: "회사 앞 국밥집이요 ㅋㅋ 매일 가는 듯" },
              { id: "g3", authorId: "m5", time: "오후 1:17", content: "저는 아직… 지금 게임 한 판만 더 하고요 🎮", reactions: [{ emoji: "😂", count: 3 }] },
              { id: "g4", authorId: "m1", time: "오후 1:20", content: "토요일 코스 사진 미리 올려둘게요. 날씨 맑대요 ☀️" },
              { id: "g5", authorId: "m4", time: "오후 1:22", content: "오 이번엔 꼭 갑니다. 지난번엔 늦잠 잤어요 😅", reactions: [{ emoji: "👍", count: 5 }] },
              { id: "g6", authorId: "m2", time: "오후 1:24", content: "가입한 지 얼마 안 된 분들도 편하게 인사 남겨주세요! 👋" },
            ],
          },
          { id: "ch4", name: "사진-공유", kind: "text", unread: true, topic: "드라이브 사진을 공유해요", messages: [
            { id: "p1", authorId: "m3", time: "오전 11:40", content: "지난 주 북한강 노을 📸 진짜 예뻤어요" },
          ] },
          { id: "ch5", name: "정비-질문", kind: "text", unread: true, topic: "차량 관리 팁을 나눠요", messages: [
            { id: "q1", authorId: "m4", time: "오전 10:05", content: "엔진오일 교체 주기 다들 어떻게 하세요?" },
            { id: "q2", authorId: "m1", time: "오전 10:12", content: "저는 1만km마다요. 주행 습관 따라 다르긴 해요." },
          ] },
        ],
      },
      {
        id: "c3",
        name: "음성 채널",
        channels: [
          { id: "v1", name: "수다방", kind: "voice", messages: [] },
          { id: "v2", name: "드라이브 중", kind: "voice", messages: [] },
        ],
      },
    ],
  },
  {
    id: "s2",
    name: "개발자 라운지",
    short: "개발",
    color: "#5b8cff",
    memberIds: ["m1", "m2", "m4", "m7"],
    categories: [
      {
        id: "d1",
        name: "채팅",
        channels: [
          { id: "dch1", name: "잡담", kind: "text", topic: "코드 말고 다른 얘기도 환영", messages: [
            { id: "x1", authorId: "m4", time: "오후 3:01", content: "배포 금요일에 하지 말자고 했잖아요… 😇" , reactions: [{ emoji: "💀", count: 6 }] },
            { id: "x2", authorId: "m2", time: "오후 3:02", content: "롤백 버튼은 제 친구입니다" },
          ] },
          { id: "dch2", name: "코드-리뷰", kind: "text", messages: [] },
        ],
      },
    ],
  },
  {
    id: "s3",
    name: "게임 파티",
    short: "🎮",
    color: "#c084fc",
    mentions: 5,
    memberIds: ["m3", "m5", "m6", "m7"],
    categories: [
      {
        id: "e1",
        name: "채팅",
        channels: [
          { id: "ech1", name: "파티-모집", kind: "text", topic: "오늘 같이 할 사람!", messages: [
            { id: "y1", authorId: "m5", time: "오후 8:30", content: "9시에 3명 구해요 🙋" },
          ] },
        ],
      },
      { id: "e2", name: "음성 채널", channels: [{ id: "ev1", name: "로비", kind: "voice", messages: [] }] },
    ],
  },
];

export const voiceOccupants: Record<string, string[]> = {
  v1: ["m2", "m5"],
  ev1: ["m5"],
};

export function findMember(id: string): Member | undefined {
  return members.find((m) => m.id === id);
}
