import { ImageResponse } from "next/og";

export const alt = "IntelliShop Mystery Shopping Services – See your business through your customers' eyes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#123B32",
          color: "#F7F6F0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 700 }}>
          IntelliShop
          <span style={{ fontSize: 20, fontWeight: 500, color: "#C6DB72", letterSpacing: 3 }}>MYSTERY SHOPPING SERVICES</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 960 }}>
            See Your Business Through Your Customers&apos; Eyes.
          </div>
          <div style={{ display: "flex", gap: 14, fontSize: 24, color: "#DCE5DC" }}>
            {["In-Person", "Telephone", "Digital", "Video", "Competitive"].map((t) => (
              <span key={t} style={{ border: "1px solid rgba(220,229,220,.35)", borderRadius: 999, padding: "8px 20px" }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
