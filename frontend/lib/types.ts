export type AuthResponse = {
  userId: string;
  username: string;
  email: string;
  role: "STUDENT" | "HOST" | "ADMIN";
  accessToken: string;
  refreshToken: string;
};

export type UserProfile = {
  userId: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  streak: number;
  studyHours: number;
  productivityScore: number;
  studyInterests: string;
  role: "STUDENT" | "HOST" | "ADMIN";
};

export type PublicUserProfile = {
  userId: string;
  username: string;
  avatar: string;
  bio: string;
  studyInterests: string;
  role: "STUDENT" | "HOST" | "ADMIN";
};

export type UpdateProfilePayload = {
  username: string;
  bio: string;
  studyInterests: string;
  avatar: string;
};

export type Room = {
  id: string;
  name: string;
  description: string;
  hostId: string;
  privateRoom: boolean;
  maxMembers: number;
  roomType: "SILENT" | "DISCUSSION" | "POMODORO" | "COMPETITIVE";
  tags: string;
  inviteCode: string;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
};

export type AnalyticsResponse = {
  totalFocusMinutes: number;
  totalSessions: number;
  studyStreak: number;
  history: { day: string; focusMinutes: number; sessionsCompleted: number }[];
};

export type TimerState = {
  roomId: string;
  focusMinutes: number;
  breakMinutes: number;
  mode: string;
  paused: boolean;
  remainingSeconds: number;
  startedAt: string;
};

export type PresenceEvent = {
  roomId: string;
  userId: string;
  onlineCount: number;
  participantIds: string[];
};

export type RoomSignalMessage = {
  roomId: string;
  senderId: string;
  targetId: string | null;
  signalType: "offer" | "answer" | "ice-candidate" | "room-ended" | "media-status";
  sdp: string | null;
  candidate: string | null;
  mid: string | null;
  lineIndex: number | null;
};

export type SocketEnvelope<T> = {
  type: string;
  payload: T;
};

export type ParticipantMediaStatus = {
  userId: string;
  username: string;
  avatar: string;
  cameraOn: boolean;
  micOn: boolean;
  screenSharing: boolean;
  speaking: boolean;
};

export type ParticipantPresence = {
  userId: string;
  username: string;
  avatar: string;
  bio: string;
  studyInterests: string;
  mediaStatus: {
    cameraOn: boolean;
    micOn: boolean;
    screenSharing: boolean;
    speaking: boolean;
  };
  joinedAt: string;
};
