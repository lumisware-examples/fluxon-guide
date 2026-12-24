import "./style.css"

export const metadata = { title: "Fluxon Task · 업무 제목" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><body>{children}</body></html>
}
