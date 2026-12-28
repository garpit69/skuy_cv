import { API_URL, getAccessToken } from "./api";

/** Ambil foto milik pengguna sebagai data URI (endpoint butuh Authorization). */
export async function fetchPhotoUri(photoId: string): Promise<string | null> {
  const token = getAccessToken();
  const res = await fetch(`${API_URL}/uploads/${photoId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });
  if (!res.ok) return null;
  const blob = await res.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(blob);
  });
}
