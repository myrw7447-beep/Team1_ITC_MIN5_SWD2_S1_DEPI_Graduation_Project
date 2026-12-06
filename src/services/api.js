const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

async function request(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(BASE_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();

  if (json.status !== "success") {
    throw new Error(json.data?.message || json.message || "حدث خطأ");
  }
  return json;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, "POST", body),
  patch: (path, body) => request(path, "PATCH", body),
};
