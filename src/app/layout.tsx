import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignSay - Learn Filipino Sign Language",
  description: "AI-Enhanced Application for Filipino Sign Language Learning",
  manifest: "/logo/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SignSay",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#cfe8d5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{ height: "100%" }}>
      <head>
        <link rel="icon" href="/logo/favicon.ico" type="image/x-icon" />
      </head>
      <body
        className="antialiased"
        style={{ height: "100%" }}
      >
        <div className="app-frame">
          <div className="app-card">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
