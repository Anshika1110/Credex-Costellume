import { ImageResponse } from "next/og";
import BrandMark from "@/components/brand-mark";

export const size = { width: 128, height: 128 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center",
      justifyContent: "center", borderRadius: 28, background: "#e4f2f9" }}>
      <BrandMark size={92} />
    </div>,
    size,
  );
}
