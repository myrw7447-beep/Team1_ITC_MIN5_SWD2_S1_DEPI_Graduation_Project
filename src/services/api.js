const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const ASSISTANT_BASE_URL = import.meta.env.VITE_ASSISTANT_API_URL || "http://localhost:5001/api/v1";

async function request(path, method = "GET", body, { timeoutMs } = {}, baseUrl = BASE_URL) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;

  const controller = timeoutMs ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  let res;
  try {
    res = await fetch(baseUrl + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      ...(controller ? { signal: controller.signal } : {}),
    });
  } catch (error) {
    if (controller?.signal.aborted) throw new Error("Assistant request timed out. Please try again.");
    throw error;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
  const json = await res.json();

  if (json.status !== "success") {
    throw new Error(json.data?.message || json.message || "حدث خطأ");
  }
  return json;
}

export const api = {
  get: (path) => request(path),
  post: (path, body, options) => request(path, "POST", body, options),
  patch: (path, body) => request(path, "PATCH", body),
};

export const assistantApi = {
  post: (path, body, options) => request(path, "POST", body, options, ASSISTANT_BASE_URL),
};
