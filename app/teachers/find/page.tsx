import { redirect } from "next/navigation"

// Keeps old links working. Search can return once there are enough teachers to need it.
export default function FindTeachersPage() {
  redirect("/teachers")
}
