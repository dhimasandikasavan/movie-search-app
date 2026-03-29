import apiClient from './client';

interface GuestSessionResponse {
  success: boolean;
  guest_session_id: string;
  expires_at: string; // "2026-03-30 10:00:00 UTC"
}

let cachedSessionId: string | null = null;
let expiresAt: Date | null = null;

export const getGuestSessionId = async (): Promise<string> => {
  const now = new Date();

  // Reuse cached session if still valid (with 5 min buffer)
  if (cachedSessionId && expiresAt && expiresAt.getTime() - now.getTime() > 5 * 60 * 1000) {
    return cachedSessionId;
  }

  const response = await apiClient.get<GuestSessionResponse>(
    '/authentication/guest_session/new',
  );

  cachedSessionId = response.data.guest_session_id;
  // TMDB returns "2026-03-30 10:00:00 UTC" — convert to Date
  expiresAt = new Date(response.data.expires_at.replace(' UTC', 'Z'));

  return cachedSessionId;
};
