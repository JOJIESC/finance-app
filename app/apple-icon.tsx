import { ImageResponse } from "next/og";

// iOS espera 180x180. Sin transparencia (iOS aplica el rounded corner).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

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
          background: "linear-gradient(135deg, #0a0a0f 0%, #1e1b4b 100%)",
          color: "#fafafa",
          fontSize: 104,
          fontWeight: 800,
          fontFamily: "system-ui",
          letterSpacing: -4,
        }}
      >
        $
      </div>
    ),
    { ...size },
  );
}
