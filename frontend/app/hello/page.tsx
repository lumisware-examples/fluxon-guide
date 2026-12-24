"use client"

import { useState, type FormEvent } from "react"
import { submit } from "../../lib/client"

export default function Hello() {
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState({ message: "", cid: "" })

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setResult({ message: "", cid: "" })
    try {
      const { message, cid } = await submit({ action: "hello", name })
      setResult({ message, cid: cid ?? "" })
    } catch {
      setResult({ message: "연결을 확인하고 다시 시도하세요.", cid: "" })
    } finally {
      setBusy(false)
    }
  }

  return <main>
    <strong>FLUXON TASK　 /　 인사</strong>
    <h1>첫 업무 호출</h1>
    <p>가상의 이름을 보내고 Worker 로그에서 같은 요청 번호를 찾아보세요.</p>
    <form onSubmit={send}>
      <label htmlFor="name">이름</label>
      <div>
        <input id="name" value={name} disabled={busy} placeholder="예) 민지"
          onChange={e => {
            setName(e.target.value)
            setResult({ message: "", cid: "" })
          }} />
        <button disabled={busy}>인사 요청</button>
      </div>
    </form>
    <section role="status">{busy ? "응답을 기다리고 있습니다." : result.message || "이름을 입력하세요."}</section>
    {result.cid && <small>cid　{result.cid}</small>}
  </main>
}
