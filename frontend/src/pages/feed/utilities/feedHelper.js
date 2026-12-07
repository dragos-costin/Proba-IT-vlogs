const API_BASE = "http://localhost:3000/api";

export function getAuthSession() {
  const token = localStorage.getItem("token");

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    currentUser = null;
  }

  let tokenPayload = null;
  try {
    if (token) {
      tokenPayload = JSON.parse(atob(token.split(".")[1]));
    }
  } catch {
    tokenPayload = null;
  }

  const myUserId =
    currentUser?.id ||
    currentUser?._id ||
    tokenPayload?.id ||
    tokenPayload?._id ||
    tokenPayload?.userId;

  const isAdmin = (currentUser?.role || tokenPayload?.role) === "admin";

  return { token, currentUser, myUserId, isAdmin };
}

export async function apiRequest(path, { token, method = "GET", body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export const extractId = (entity) => entity?._id || entity?.id || entity;

export const isSameId = (a, b) => Boolean(a && b && String(a) === String(b));

export function getLikeCount(vlog) {
  if (typeof vlog.likeCount === "number") return vlog.likeCount;
  return Array.isArray(vlog.likes) ? vlog.likes.length : 0;
}

export function isLikedByMe(vlog, myUserId) {
  if (!myUserId || !Array.isArray(vlog.likes)) return false;
  return vlog.likes.some((id) => isSameId(id, myUserId));
}
