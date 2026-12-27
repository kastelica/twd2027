import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          background: "#241014",
          color: "#f7f1e6",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 72, lineHeight: 1.05 }}>Thinking While Drinking</div>
        <div style={{ marginTop: 24, fontSize: 32, color: "#d8c7b4" }}>
          Conversation nights in San Diego and Phoenix
        </div>
      </div>
    ),
    size,
  );
}
