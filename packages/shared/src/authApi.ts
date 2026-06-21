import type { AuthResponse, CreateEventInput, Event, User } from "./types";
import { apiFetch, setToken } from "./api/client";

export async function registerUser(input: {
  email: string;
  password: string;
  name: string;
  nameKh?: string;
  phone?: string;
}): Promise<AuthResponse> {
  const res = await apiFetch<{ data: AuthResponse }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
    auth: false,
  });
  setToken(res.data.token);
  return res.data;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiFetch<{ data: AuthResponse }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
    auth: false,
  });
  setToken(res.data.token);
  return res.data;
}

export async function fetchMe(): Promise<User> {
  const res = await apiFetch<{ data: User }>("/auth/me");
  return res.data;
}

export function logoutUser() {
  setToken(null);
}

export async function listEvents(): Promise<Event[]> {
  const res = await apiFetch<{ data: Event[] }>("/events");
  return res.data;
}

export async function createEvent(input: CreateEventInput): Promise<Event> {
  const res = await apiFetch<{ data: Event }>("/events", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function getEvent(id: string): Promise<Event> {
  const res = await apiFetch<{ data: Event }>(`/events/${id}`);
  return res.data;
}

export async function updateEvent(id: string, input: Partial<CreateEventInput>): Promise<Event> {
  const res = await apiFetch<{ data: Event }>(`/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function setEventCover(id: string, coverImageUrl: string): Promise<Event> {
  const res = await apiFetch<{ data: Event }>(`/events/${id}/cover`, {
    method: "POST",
    body: JSON.stringify({ coverImageUrl }),
  });
  return res.data;
}

export async function updateProfile(input: {
  name?: string;
  nameKh?: string;
  phone?: string;
  avatarUrl?: string;
}): Promise<User> {
  const res = await apiFetch<{ data: User }>("/auth/profile", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function sendPhoneOtp(phone: string, telegramChatId?: string) {
  const res = await apiFetch<{
    data: { phone: string; sent: boolean; channel?: string; devCode?: string; hint?: string };
  }>("/auth/phone/send-otp", {
    method: "POST",
    body: JSON.stringify({ phone, telegramChatId: telegramChatId || undefined }),
    auth: false,
  });
  return res.data;
}

export async function getTelegramBotInfo() {
  const res = await apiFetch<{
    data: { configured: boolean; username: string | null; botUrl: string | null };
  }>("/telegram/bot-info", { auth: false });
  return res.data;
}

export async function verifyPhoneOtp(input: {
  phone: string;
  code: string;
  name?: string;
  nameKh?: string;
  telegramChatId?: string;
}) {
  const res = await apiFetch<{ data: AuthResponse }>("/auth/phone/verify", {
    method: "POST",
    body: JSON.stringify(input),
    auth: false,
  });
  setToken(res.data.token);
  return res.data;
}
