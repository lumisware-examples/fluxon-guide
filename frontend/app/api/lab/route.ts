import { work } from "./transport"

export const runtime = "nodejs"

function reply(status: number, message: string, cid?: string) {
  return Response.json({ message, cid }, { status, headers: { "Cache-Control": "no-store" } })
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin")
  const type = req.headers.get("content-type")?.split(";")[0].trim()
  if (origin !== "http://127.0.0.1:3000" || type !== "application/json")
    return reply(403, "요청 출처와 형식을 확인하세요.")

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== "object" || Array.isArray(body))
    return reply(400, "요청 본문을 확인하세요.")

  const hello = body.action === "hello"
  const field = hello ? "name" : "title"
  if ((!hello && body.action !== "preview") || typeof body[field] !== "string" ||
      Object.keys(body).some(key => key !== "action" && key !== field))
    return reply(400, "허용되지 않은 요청입니다.")

  if (hello) {
    if (!body.name.trim() || Array.from(body.name).length > 40)
      return reply(400, "이름을 1~40자로 입력하세요.")
  } else {
    if (!body.title.trim()) return reply(400, "제목을 입력하세요.")
    if (Array.from(body.title).length > 60) return reply(400, "제목은 60자 이내로 입력하세요.")
  }

  try {
    const result = hello
      ? await work("HelloFluxon", { name: body.name })
      : await work("EchoTitle", { title: body.title })
    if (result.error_code !== 0) return reply(502, "업무 연결을 확인하세요.")
    const data = result.response_data
    if (data.ret_code !== 0) return reply(422, "입력값을 다시 확인하세요.")
    const message = hello ? data.result?.message : data.result?.title
    if (typeof message !== "string") throw Error()
    // 인사 실습에서만 로컬 로그를 찾을 요청 번호를 표시합니다.
    return reply(200, message, hello && typeof result.cid === "string" ? result.cid : undefined)
  } catch {
    return reply(502, "응답을 확인하지 못했습니다. 개발용 배포와 연결을 확인하세요.")
  }
}
