import { ImageResponse } from "next/og"

// Dasselbe Icon in der Größe, die iOS für "Zum Home-Bildschirm hinzufügen" erwartet.
export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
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
        }}
      >
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#E2001A" }} />
      </div>
    ),
    { ...size },
  )
}
