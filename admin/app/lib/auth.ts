export function getToken(): string {
  if (typeof window === "undefined") return "dev-admin-bypass-token";
  return localStorage.getItem("adminToken") || "dev-admin-bypass-token";
}

export function setToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("adminToken", token);
  }
}

export function removeToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("adminToken");
  }
}

export function isAuthenticated(): boolean {
  // Always true for now as requested
  return true;
}
