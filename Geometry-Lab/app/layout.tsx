import type { Metadata } from "next";
import "./globals.css";
import { colorModeScript } from "./color-mode";

export const metadata: Metadata = {
  title: "Geometry Lab",
  description: "Learn geometry through visual notes, live formula simulations, games and guided practice.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorModeScript }} />
      </head>
      <body className="bg-surface">
        <div className="isolate">{children}</div>
      </body>
    </html>
  );
}
