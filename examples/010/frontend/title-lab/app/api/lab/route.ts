import { work } from "./transport"

export const runtime = "nodejs"

function reply(status: number, message: string) {
  return Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } })
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin")
  const type = req.headers.get("content-type")?.split(";")[0].trim()
  if (origin !== "http://127.0.0.1:3000" || type !== "application/json")
    return reply(403, "요청 출처와 형식을 확인하세요.")

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      body.action !== "preview" || typeof body.title !== "string" ||
      Object.keys(body).some(k => !["action", "title"].includes(k)))
    return reply(400, "허용되지 않은 요청입니다.")
  if (!body.title.trim()) return reply(400, "제목을 입력하세요.")
  if (Array.from(body.title).length > 60) return reply(400, "제목은 60자 이내로 입력하세요.")

  try {
    const result = await work("EchoTitle", { title: body.title })
    if (result.error_code !== 0) return reply(502, "업무 연결을 확인하세요.")
    const data = result.response_data
    if (data.ret_code !== 0) return reply(422, "제목을 다시 확인하세요.")
    if (typeof data.result?.title !== "string") throw Error()
    return reply(200, data.result.title)
  } catch {
    return reply(502, "응답을 확인하지 못했습니다. 잠시 후 다시 시도하세요.")
  }
}
