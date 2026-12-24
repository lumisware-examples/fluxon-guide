"use client"

import { useState, type FormEvent } from "react"
import { submit } from "../../lib/client"

type Phase = "입력" | "대기" | "성공" | "실패"

export default function Page() {
  const [title, setTitle] = useState("")
  const [phase, setPhase] = useState<Phase>("입력")
  const [message, setMessage] = useState("")
  const busy = phase === "대기"

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setPhase("대기")
    setMessage("응답을 기다리고 있습니다.")
    try {
      const result = await submit({ action: "preview", title })
      setPhase(result.ok ? "성공" : "실패")
      setMessage(result.message)
    } catch {
      setPhase("실패")
      setMessage("연결을 확인한 뒤 다시 시도하세요.")
    }
  }

  return <main>
    <strong>FLUXON TASK　 /　 업무 제목</strong>
    <h1>업무 제목 확인</h1>
    <p>입력한 제목을 돌려받습니다. 데이터베이스에 저장하지 않습니다.</p>
    <form onSubmit={send}>
      <label htmlFor="title">업무 제목</label>
      <div>
        <input id="title" value={title} disabled={busy} placeholder="예) 회의 자료 준비"
          onChange={event => {
            setTitle(event.target.value)
            setPhase("입력")
            setMessage("")
          }} />
        <button disabled={busy}>{busy ? "전송 중" : "등록"}</button>
      </div>
      <small>{Array.from(title).length} / 60자</small>
    </form>
    <section role="status" data-phase={phase}>
      <b>{phase}</b><span>{message || "제목을 입력하고 등록을 눌러 보세요."}</span>
    </section>
  </main>
}
