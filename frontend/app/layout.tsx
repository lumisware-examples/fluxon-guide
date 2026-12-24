import "./style.css"
import HomeLink from "../components/HomeLink"

export const metadata = { title: "Fluxon Task · Starter" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ko"><body><HomeLink />{children}</body></html>
}
