import { ENV } from "../config/env"

export async function api<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${ENV.API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || "API error")
  }

  return res.json()
}
