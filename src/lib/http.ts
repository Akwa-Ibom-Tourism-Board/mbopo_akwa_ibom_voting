import { API_BASE_URL } from "./config";

export class ApiError extends Error {
  status: number;
  errors?: string[];

  constructor(message: string, status: number, errors?: string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface ApiEnvelope<T> {
  status: "success" | "error";
  message: string;
  data?: T;
  errors?: string[];
}

// Entirely unauthenticated — every route this site calls is one of the
// backend's /public/* endpoints (see mbopo_akwa_ibom_backend's src/public/).
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers as Record<string, string>) },
    });
  } catch {
    throw new ApiError("We couldn't reach the server. Check your connection.", 0);
  }

  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => undefined)) as ApiEnvelope<T> | undefined;

  if (!response.ok) {
    const fallback =
      response.status === 429 ? "Too many tries. Please wait a minute." : response.statusText;
    throw new ApiError(body?.message ?? fallback, response.status, body?.errors);
  }

  // A page instead of JSON means the API address is wrong.
  if (!body) throw new ApiError("The server sent an unexpected reply.", 502);
  return body.data as T;
}

export function friendlyMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  return error instanceof ApiError && (error.status < 500 || error.status === 503)
    ? error.message
    : fallback;
}
