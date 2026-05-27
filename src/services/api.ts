const runtimeApiUrl =
  typeof window !== "undefined" ? window.__APP_CONFIG__?.API_URL : undefined;

const API_URL = runtimeApiUrl ?? import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: HttpMethod;
  token?: string | null;
  body?: unknown;
}

export const apiRequest = async <T>(
  path: string,
  { method = "GET", token, body }: RequestOptions = {},
) => {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const data = (await response.json()) as { message?: string };
      if (data.message) {
        message = data.message;
      }
    } catch {
      // Ignore invalid JSON bodies from the API.
    }

    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
};
