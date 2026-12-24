export async function submit(title: string) {
  const res = await fetch("/api/lab", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "preview", title }),
    signal: AbortSignal.timeout(35000)
  })
  const data = await res.json()
  if (typeof data.message !== "string") throw Error()
  return { ok: res.ok, message: data.message }
}
