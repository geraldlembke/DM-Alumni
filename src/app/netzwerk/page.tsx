import { permanentRedirect } from "next/navigation"

// Old address from before the dashboard area (PROJ-3 EC-5).
export default function Page() {
  permanentRedirect("/dashboard/mitglieder")
}
