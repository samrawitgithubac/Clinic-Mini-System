export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

/** Clear session and redirect to login (use from dashboard logout buttons). */
export function logout(router) {
  clearSession();
  if (router) {
    router.replace("/login");
    return;
  }
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

export function saveSession(token, user) {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}
