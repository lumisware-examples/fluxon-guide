"use client"

import { useState } from "react"

export default function Inspect() {
  const [message, setMessage] = useState("파일을 선택하세요.")
  async function inspect(file: File) {
    try {
      const { call, request_data } = JSON.parse(await file.text())
      const field = call === "HelloFluxon" ? "name" : call === "EchoTitle" ? "title" : "label"
      const value = request_data?.[field]
      if (!["FolderCheck", "ToolCheck", "HelloFluxon", "EchoTitle"].includes(call))
        return setMessage("업무 이름을 확인하세요.")
      if (typeof value !== "string" || !value.trim())
        return setMessage("request_data." + field + " 값을 확인하세요.")
      setMessage(call + " · " + value.trim())
    } catch {
      setMessage("JSON 파일을 읽을 수 없습니다.")
    }
  }
  return <main>
    <strong>FLUXON TASK　 /　 파일 확인</strong>
    <h1>테스트 요청 읽기</h1>
    <p>backend/demo/team/tasks/test 폴더에서 JSON을 고르세요. 브라우저에서만 내용을 읽습니다.</p>
    <div><input type="file" aria-label="요청 JSON" accept=".json" onChange={event => {
      const file = event.target.files?.[0]
      if (file) void inspect(file)
      event.target.value = ""
    }} /></div>
    <section role="status">{message}</section>
  </main>
}
