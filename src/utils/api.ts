const CONNECTION_ERROR = "Không thể kết nối với SpeakE AI. Vui lòng thử lại sau giây lát.";

/** POSTs to one of our /api routes. The errors it throws have a message that can be shown to the learner. */
export async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  }).catch(() => {
    throw new Error(CONNECTION_ERROR);
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || CONNECTION_ERROR);
  return data;
}
