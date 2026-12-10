import { redirect } from "next/navigation"

// The account page moved to "Mein Profil"; old links and bookmarks keep working.
export default function Page() {
  redirect("/profil")
}
