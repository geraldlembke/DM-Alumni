import { ImageResponse } from "next/og"

// Es gab noch kein Favicon (siehe design.md: "Logo vorerst neutraler Platzhalter"). Browser-Tab-Icon
// im Markenlook: schwarze Kachel mit dem roten Punkt aus dem Wortzeichen „digital.connect".
export const size = { width: 32, height: 32 }
export const contentType = "image/png"

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#141516",
          borderRadius: 6,
        }}
      >
        <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#E2001A" }} />
      </div>
    ),
    { ...size },
  )
}
