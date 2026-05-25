import { ImageResponse } from "next/og";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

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
          background: "linear-gradient(135deg, #0a0a0f 0%, #1e1b4b 100%)",
          borderRadius: 44,
          color: "#fafafa",
          fontSize: 110,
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
