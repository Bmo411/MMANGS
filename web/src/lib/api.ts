import type { BallotInput, Results } from "../../../api/src/event";
export async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...options?.headers },
    signal: options?.signal ?? AbortSignal.timeout(12_000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(body?.error || "No pudimos conectar. Intenta de nuevo.");
  return body as T;
}
export type SavedBallot = BallotInput & { updatedAt?: string };
export type Pulse = { ballots: number; results: Results };
