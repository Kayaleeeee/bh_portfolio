// Only the public, low-privilege publishable key is used by the browser.
const project = "https://ibvlzdgdbslpnhabidzu.supabase.co";
const publishableKey = "sb_publishable_Wvj_wvgxjOQS7718LaPMqw_UVan4NR2";
const bucket = "portfolio-stills";
export const publicStillBase = project + "/storage/v1/object/public/" + bucket + "/";

export type HomeFrame = { id: string; title: string; src: string; position: number; mobilePosition?: number; defaultStyle?: boolean };
export type AdminSession = { access_token: string; user: { id: string; email?: string } };

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("apikey", publishableKey);
  if (token) headers.set("Authorization", "Bearer " + token);
  const response = await fetch(project + path, { ...init, headers });
  if (!response.ok) {
    const message = await response.json().catch(() => ({}));
    throw new Error(message.msg || message.message || message.error_description || "요청 실패 (" + response.status + ")");
  }
  if (response.status === 204 || response.headers.get("content-length") === "0") return undefined as T;
  const body = await response.text();
  return body ? JSON.parse(body) as T : undefined as T;
}
const json = { "Content-Type": "application/json" };

export const signIn = async (email: string, password: string) => {
  const session = await request<AdminSession>("/auth/v1/token?grant_type=password", {
    method: "POST", headers: json, body: JSON.stringify({ email, password }),
  });
  const access = await request<{ id: number }[]>("/rest/v1/portfolio_admin_access?select=id", {}, session.access_token);
  if (!access.length) throw new Error("이 계정은 관리자 권한이 없거나 이메일 인증이 완료되지 않았습니다.");
  return session;
};
export const signOut = (session: AdminSession) => request("/auth/v1/logout", { method: "POST" }, session.access_token);

export async function readContent(key: string): Promise<unknown[] | null> {
  const data = await request<{ value: unknown[] }[]>("/rest/v1/portfolio_content?select=value&key=eq." + encodeURIComponent(key), { cache: "no-store" });
  return data.length && Array.isArray(data[0].value) ? data[0].value : null;
}

export const saveContent = (key: string, value: unknown[], session: AdminSession) => request(
  "/rest/v1/portfolio_content?on_conflict=key",
  { method: "POST", headers: { ...json, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }) },
  session.access_token,
);

export const safeStill = (value: unknown): value is string => typeof value === "string" && (
  value.startsWith(publicStillBase) || /^\/stills\/[\w./-]+$/.test(value) ||
  /^\/static\/media\/[\w.%-]+$/.test(value) || /^https:\/\/i\.vimeocdn\.com\/video\/[\w?&=%.x-]+$/.test(value)
);

export function parseStills(value: unknown[] | null): string[] | null {
  return value && value.every(safeStill) ? value : null;
}
export function parseHome(value: unknown[] | null): HomeFrame[] | null {
  if (!value || !value.length || value.length > 12) return null;
  const frames = value as HomeFrame[];
  return frames.every(f => f && typeof f.id === "string" && /^\d+$/.test(f.id) &&
    typeof f.title === "string" && f.title.length > 0 && f.title.length <= 300 && safeStill(f.src) &&
    Number.isFinite(f.position) && f.position >= 0 && f.position <= 100 &&
    (f.mobilePosition === undefined || (Number.isFinite(f.mobilePosition) && f.mobilePosition >= 0 && f.mobilePosition <= 100))) &&
    new Set(frames.map(f => f.id)).size === frames.length ? frames : null;
}
export async function uploadStill(file: File, session: AdminSession): Promise<string> {
  const formats: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  const ext = formats[file.type];
  if (!ext) throw new Error("JPG, PNG, WEBP 사진만 추가할 수 있어요.");
  if (!file.size || file.size > 6 * 1024 * 1024) throw new Error("사진은 6MB 이하로 준비해 주세요.");
  const path = "images/" + crypto.randomUUID() + "." + ext;
  await request("/storage/v1/object/" + bucket + "/" + path, {
    method: "POST", headers: { "Content-Type": file.type, "x-upsert": "false", "cache-control": "31536000" }, body: file,
  }, session.access_token);
  return publicStillBase + path;
}

export type Credit = { role: string; name: string };
export function parseCredits(value: unknown[] | null): Credit[] | null {
  if (!value || value.length > 40) return null;
  return value.every(item => {
    if (!item || typeof item !== "object") return false;
    const credit = item as Credit;
    return typeof credit.role === "string" && credit.role.trim().length > 0 && credit.role.length <= 120 &&
      typeof credit.name === "string" && credit.name.trim().length > 0 && credit.name.length <= 300;
  }) ? value as Credit[] : null;
}
