// 로컬 실습 서버에서만 실행합니다.
const origin = "http://127.0.0.1:3000"
const valid = { action: "preview", title: "회의 자료 준비" }
for (const [label, body, from, expected] of [
  ["정상", valid, origin, 200],
  ["동작 변경", { ...valid, action: "other" }, origin, 400],
  ["필드 추가", { ...valid, call: "EchoTitle" }, origin, 400],
  ["다른 출처", valid, "https://example.invalid", 403],
]) {
  const res = await fetch(origin + "/api/lab", {
    method: "POST", headers: { Origin: from, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  })
  const { message } = await res.json()
  console.log(label, res.status, message)
  if (res.status !== expected || (expected === 200 && message !== valid.title))
    process.exitCode = 1
}
