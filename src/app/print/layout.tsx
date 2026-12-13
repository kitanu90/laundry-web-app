import type { Metadata } from "next";
export const metadata: Metadata = { title: "Print", robots: { index: false } };
export default function L({ children }: { children: React.ReactNode }) {
  return <div style={{ background: "#fff", minHeight: "100vh" }}>{children}</div>;
}
