"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { FehlerZustand } from "@/components/seitenmuster"

// AC-7, EC-1: a section that fails to load shows its own error with "Erneut versuchen";
// the rest of the dashboard stays.
class Grenze extends React.Component<
  { children: React.ReactNode; onErneut: () => void },
  { fehler: boolean }
> {
  state = { fehler: false }

  static getDerivedStateFromError() {
    return { fehler: true }
  }

  erneut = () => {
    this.setState({ fehler: false })
    this.props.onErneut()
  }

  render() {
    if (this.state.fehler) {
      return <FehlerZustand meldung="Das konnten wir gerade nicht laden. Bitte versuch es noch einmal." onErneut={this.erneut} />
    }
    return this.props.children
  }
}

export function BereichFehlergrenze({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  // Fetches the server part of the page again, so the failed section loads anew.
  return <Grenze onErneut={() => router.refresh()}>{children}</Grenze>
}
