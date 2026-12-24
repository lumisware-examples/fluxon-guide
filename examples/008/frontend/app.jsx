import React, {useState} from "react";
import {createRoot} from "react-dom/client";

function App(){
  const [name,setName]=useState("민지");
  const [view,set]=useState({state:"입력",message:"이름을 입력하고 인사를 요청하세요."});
  const busy=view.state==="대기";
  async function submit(e){
    e.preventDefault();
    set({state:"대기",message:"Worker 응답을 기다리고 있어요."});
    try {
      const response=await fetch("/api/hello",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});
      if(!response.ok)throw Error();
      const {error_code,response_data:data,cid}=await response.json();
      if(error_code!==0) return set({state:"실패",message:"요청 오류 "+error_code});
      const info={cid,code:data.ret_code};
      if(data.ret_code!==0) return set({...info,state:"실패",message:data.ret_msg});
      set({...info,state:"성공",message:data.result.message});
    }catch{set({state:"실패",message:"개발 서버와 Gateway 연결을 확인하세요."});}
  }
  return <>
    <header>FLUXON　 /　 008　　 <span>demo · team · tasks</span></header>
    <h1>HelloFluxon <small>인사말 실습</small></h1>
    <form onSubmit={submit}>
      <input aria-label="이름" placeholder="이름" value={name} disabled={busy} maxLength={40} onChange={e=>setName(e.target.value)}/>
      <button disabled={busy}>인사 요청</button>
    </form>
    <output className={view.state} aria-live="polite">
      <strong>{view.state}</strong> {view.message}
      {view.cid && <footer>error_code 0　 ret_code {view.code}　 cid {view.cid}</footer>}
    </output>
  </>;
}
createRoot(document.getElementById("root")).render(<App/>);
