const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

// All application resources (including the assistant) use the same backend origin.
async function request(path, method = "GET", body, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { Accept: "application/json, application/fhir+json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = options.timeoutMs ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), options.timeoutMs) : null;
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller?.signal,
    });
  } catch (error) {
    if (controller?.signal.aborted) throw new Error("Request timed out. Please try again.");
    throw new Error("Unable to connect to SHIFA server. Check your connection and API URL.");
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok || payload?.status === "fail" || payload?.status === "error") {
    const message = payload?.data?.message || payload?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }
  // FHIR endpoints intentionally return raw FHIR resources, not a jSend envelope.
  if (contentType.includes("application/fhir+json")) return { status: "success", data: payload, fhir: true };
  return payload ?? { status: "success", data: null };
}

export const api = {
  get: (path) => request(path),
  post: (path, body, options) => request(path, "POST", body, options),
  patch: (path, body) => request(path, "PATCH", body),
  delete: (path) => request(path, "DELETE"),
};

export const assistantApi = {
  post: (path, body, options) => request(path, "POST", body, options),
};

export const queryString = (values = {}) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `?${query}` : "";
};
