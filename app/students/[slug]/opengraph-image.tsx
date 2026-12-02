import { ImageResponse } from "next/og";
import { getStudent } from "@/lib/students";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const student = getStudent(slug);
  return new ImageResponse(
    <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F1F5F6", color: "#252829", padding: "64px 72px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", fontSize: 28, fontWeight: 800 }}><span style={{ color: "#5C1FD0", marginRight: 9 }}>*</span><span>buildemics</span><span style={{ color: "#5C1FD0" }}>.</span></div>
      <div style={{ display: "flex", alignItems: "center", gap: 46 }}>
        <div style={{ width: 190, height: 190, borderRadius: 44, background: "linear-gradient(135deg,#BA8CEE,#5C1FD0)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 800 }}>{student?.initials || "?"}</div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}><div style={{ fontSize: 26, color: "#5C1FD0", marginBottom: 14 }}>{student?.featured ? "Buildemics Researcher" : "Student profile"}</div><div style={{ fontSize: 66, fontWeight: 800, letterSpacing: "-3px" }}>{student?.name || "Student"}</div><div style={{ fontSize: 30, lineHeight: 1.35, marginTop: 16, color: "#4f5355" }}>{student?.headline || "Discover young researchers and builders."}</div></div>
      </div>
      <div style={{ display: "flex", fontSize: 24, color: "#6c7174" }}><span>students.buildemics.com/</span><span>{slug}</span></div>
    </div>,
    size,
  );
}
