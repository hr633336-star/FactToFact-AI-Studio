import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "FactToFact AI Studio",
  description: "Create cinematic AI videos from your ideas."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
