import { redirect } from "next/navigation"

// The old deals showed prices the shop doesn't charge. This can return with real offers.
export default function DealsPage() {
  redirect("/shop")
}
