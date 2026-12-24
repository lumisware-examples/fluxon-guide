type LabInput = { action: "hello", name: string } | { action: "preview", title: string }

export async function submit(input: LabInput) {
  const res = await fetch("/api/lab", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(35000)
  })
  const data = await res.json()
  if (typeof data.message !== "string") throw Error()
  return { ok: res.ok, message: data.message as string, cid: data.cid as string | undefined }
}
