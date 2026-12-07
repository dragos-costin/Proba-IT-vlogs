const API_BASE = "http://localhost:3000/api";

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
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

export function parseTagsInput(rawTags) {
  return rawTags
    .split(",")
    .map((tag) => tag.replace(/^#/, "").trim())
    .filter(Boolean);
}

export async function uploadVlogWithCloudinary({
  token,
  videoFile,
  title,
  description,
  tags,
}) {
  const sigRes = await apiRequest("/vlogs/upload-signature", { token });
  if (!sigRes.ok) {
    throw new Error(sigRes.data.error || "Could not initialize upload.");
  }

  const sigData = sigRes.data;
  const formData = new FormData();
  formData.append("file", videoFile);
  formData.append("api_key", sigData.apiKey);
  formData.append("timestamp", sigData.timestamp);
  formData.append("signature", sigData.signature);
  formData.append("folder", sigData.folder);

  const cloudRes = await fetch(
    `https://api.cloudinary.com/v1_1/${sigData.cloudName}/video/upload`,
    { method: "POST", body: formData },
  );
  const cloudData = await cloudRes.json();

  if (!cloudRes.ok) {
    throw new Error(cloudData.error?.message || "Cloudinary upload failed.");
  }

  const firstFrameUrl = cloudData.secure_url
    .replace("/video/upload/", "/video/upload/so_auto/")
    .replace(/\.[^/.]+$/, ".jpg");

  const createRes = await apiRequest("/vlogs", {
    token,
    method: "POST",
    body: {
      title: title.trim(),
      description: description.trim(),
      videoUrl: cloudData.secure_url,
      publicId: cloudData.public_id,
      placeholderPhoto: firstFrameUrl,
      tags: parseTagsInput(tags),
    },
  });

  if (!createRes.ok) {
    throw new Error(createRes.data.error || "Failed to save vlog.");
  }

  return createRes.data.vlog;
}
