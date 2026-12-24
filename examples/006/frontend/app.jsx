import React, { useState } from "react";
import { createRoot } from "react-dom/client";

function App() {
  const [message, setMessage] = useState("파일을 기다리고 있어요.");
  async function check(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setMessage("파일 읽는 중…");
    try {
      const data = JSON.parse(await file.text());
      const name = data?.request_data?.name;
      if (typeof name !== "string" || !name.trim() || data?.call !== "HelloFluxon") {
        setMessage("call과 request_data.name을 확인하세요.");
        return;
      }
      setMessage(data.call + "  ·  " + name.trim());
    } catch {
      setMessage("JSON 파일을 읽을 수 없습니다.");
    }
  }
  return <>
    <b>FLUXON  /  LOCAL</b>
    <h1>HelloFluxon 요청 확인</h1>
    <p>test 폴더의 JSON 파일을 선택하세요. 이 화면은 파일을 PC에서만 읽습니다.</p>
    <label>JSON 파일 선택<input type="file" accept=".json" onChange={check}/></label>
    <output>{message}</output>
  </>;
}
createRoot(document.getElementById("root")).render(<App/>);
