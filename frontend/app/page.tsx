import Link from "next/link"

const labs = [
  ["/inspect", "테스트 요청 읽기", "JSON 파일에서 업무 이름과 입력값 확인"],
  ["/hello", "첫 업무 호출", "HelloFluxon으로 인사말과 요청 번호 확인"],
  ["/title", "업무 제목 확인", "EchoTitle로 제목 전송과 오류 처리 실습"],
]

export default function Home() {
  return <main>
    <strong>FLUXON DEVELOPER GUIDE　 /　 STARTER</strong>
    <h1>Fluxon Task</h1>
    <p>먼저 요청 파일을 살펴보세요. 인사와 업무 제목은 해당 업무를 개발용으로 배포한 뒤 실행할 수 있습니다.</p>
    <ul>{labs.map(([path, label, description]) =>
      <li key={path}><Link href={path}><b>{label}</b><small>{description}</small></Link></li>
    )}</ul>
  </main>
}
