const FLAG = "admin_session";

// A cookie with no expiry date is a "session cookie":
// the browser deletes it when it closes.
export function markAdminSession() {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${FLAG}=1; path=/; SameSite=Lax${secure}`;
}

export function hasAdminSession() {
  return document.cookie.split("; ").some((c) => c.startsWith(`${FLAG}=`));
}

export function clearAdminSession() {
  document.cookie = `${FLAG}=; path=/; max-age=0`;
}