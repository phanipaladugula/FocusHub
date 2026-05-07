import { AuthResponse, AnalyticsResponse, ChatMessage, PublicUserProfile, Room, TimerState, UpdateProfilePayload, UserProfile } from "@/lib/types";

function normalizeApiBaseUrl(value?: string) {
  const raw = (value ?? "http://localhost:8080").trim().replace(/\/+$/, "");
  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

const API_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

type RequestOptions = RequestInit & { token?: string };

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new ApiError(error.message ?? "Request failed", response.status);
  }

  return response.json();
}

export const api = {
  register: (payload: { username: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: (token: string) => request<UserProfile>("/auth/me", { token }),
  logout: (refreshToken: string) =>
    request<{ message: string }>("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }),
  profile: (token: string) => request<UserProfile>("/profile", { token }),
  publicProfile: (userId: string) => request<PublicUserProfile>(`/profile/${userId}`),
  updateProfile: (payload: UpdateProfilePayload, token: string) =>
    request<UserProfile>("/profile", { method: "PUT", body: JSON.stringify(payload), token }),
  changePassword: (payload: { currentPassword: string; newPassword: string }, token: string) =>
    request<{ message: string }>("/profile/change-password", { method: "POST", body: JSON.stringify(payload), token }),
  rooms: (token?: string) => request<Room[]>("/rooms", token ? { token } : {}),
  room: (id: string, token?: string) => request<Room>(`/rooms/${id}`, token ? { token } : {}),
  createRoom: (payload: Partial<Room>, token: string) =>
    request<Room>("/rooms", { method: "POST", body: JSON.stringify(payload), token }),
  joinRoomByCode: (inviteCode: string, token: string) =>
    request<Room>("/rooms/join-by-code", { method: "POST", body: JSON.stringify({ inviteCode }), token }),
  messages: (roomId: string, token?: string) => request<ChatMessage[]>(`/rooms/${roomId}/messages`, token ? { token } : {}),
  timer: (roomId: string, token?: string) => request<TimerState>(`/rooms/${roomId}/timer`, token ? { token } : {}),
  analytics: (token: string) => request<AnalyticsResponse>("/analytics/user", { token })
};
