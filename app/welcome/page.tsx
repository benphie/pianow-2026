import { redirect } from "next/navigation"

// Keeps old links working: the home page replaced this one
export default function WelcomePage() {
  redirect("/")
}
