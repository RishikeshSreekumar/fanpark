// Admin fetch: cookies are sent automatically (same-origin, httpOnly).
// The NEXT_PUBLIC_ADMIN_SECRET is no longer needed client-side.
export function adminFetch(input: string, init?: RequestInit) {
  return fetch(input, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
}
