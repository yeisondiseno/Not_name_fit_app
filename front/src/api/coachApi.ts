// Utils
import { apiRequest } from "@/api/client";

export type CoachMessageDto = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
};

export type CoachThreadResponse = {
  messages: CoachMessageDto[];
  messages_remaining: number;
  cap_per_day: number;
};

export type CoachSendResponse = {
  message: CoachMessageDto;
  messages_remaining: number;
  cap_per_day: number;
};

export const fetchCoachMessages = async (locale: string): Promise<CoachThreadResponse> =>
  apiRequest(`/coach/messages?locale=${encodeURIComponent(locale)}`);

export const sendCoachMessage = async (
  content: string,
  locale: string,
): Promise<CoachSendResponse> =>
  apiRequest("/coach/messages", {
    method: "POST",
    body: JSON.stringify({ content, locale }),
  });
