import { t } from "../i18n";
import { ApiError } from "../lib/errors";
import { getToken, reportUnauthorized } from "./session";


export const API_BASE_URL: string =
    import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export function jsonBody(body: unknown): RequestInit {
  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

async function readErrorMessage(response: Response): Promise<string> {
  let body: unknown;
  try {
    body = await response.json();
  }
  catch {
    return t("error.http", { status: response.status });
  }

  if (typeof body === "object" && body !== null && "message" in body) {
    const { message } = body;
    if (typeof message === "string" && message.trim()) return message;
    if (Array.isArray(message)) {
      const lines = message.filter(
          (line): line is string => typeof line === "string" && line.trim().length > 0,
      );
      if (lines.length > 0) return lines.join(". ");
    }
  }

  return t("error.http", { status: response.status });
}

async function send(path: string, init?: RequestInit): Promise<Response> {
  const token = getToken();
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${ token }`);

  let response: Response;
  try {
    response = await fetch(`${ API_BASE_URL }${ path }`, { ...init, headers });
  }
  catch {
    throw new ApiError(0, t("error.offline"));
  }

  if (response.status === 401 && token) reportUnauthorized(token);
  if (!response.ok) throw new ApiError(response.status, await readErrorMessage(response));
  return response;
}

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await send(path, init);
  try {
    return (await response.json()) as T;
  }
  catch {
    throw new ApiError(response.status, t("error.http", { status: response.status }));
  }
}

export async function requestVoid(path: string, init?: RequestInit): Promise<void> {
  await send(path, init);
}
