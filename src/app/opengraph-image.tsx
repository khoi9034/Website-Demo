import { ImageResponse } from "next/og";

export const alt =
  "Local Business Demo Studio — one shared system, many local business concepts.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background: "#f4f1e8",
          color: "#1d2c23",
          display: "flex",
          fontFamily: "serif",
          height: "100%",
          padding: 54,
          width: "100%",
        }}
      >
        <div
          style={{
            border: "2px solid #25352b",
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 58,
          }}
        >
          <div
            style={{
              color: "#8a4f2d",
              display: "flex",
              fontFamily: "sans-serif",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 5,
              textTransform: "uppercase",
            }}
          >
            Internal concept workspace
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 76,
                letterSpacing: -4,
                lineHeight: 0.98,
                maxWidth: 900,
              }}
            >
              Local Business Demo Studio
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "sans-serif",
                fontSize: 28,
                marginTop: 28,
              }}
            >
              One shared system. Many polished local-business concepts.
            </div>
          </div>
          <div
            style={{
              alignItems: "center",
              display: "flex",
              fontFamily: "sans-serif",
              fontSize: 20,
              gap: 18,
            }}
          >
            <span
              style={{
                background: "#8a4f2d",
                display: "flex",
                height: 12,
                width: 12,
              }}
            />
            Restaurants · Services · Retail · Professional · Fitness
          </div>
        </div>
      </div>
    ),
    size,
  );
}
