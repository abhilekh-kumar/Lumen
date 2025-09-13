import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BubbleScreen from "@/components/screens/BubbleScreen";
import { ThemeProvider } from "@/theme/ThemeProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Lumen",
  description: "A gamified learning experience",
};

// Optional: no-flicker inline script (before React hydrates)
const noFlash = `
(function() {
  try {
    var mode = localStorage.getItem('themeMode') || 'system';
    var isSystemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var shouldDark = mode === 'dark' || (mode === 'system' && isSystemDark);
    if (shouldDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlash }} />
      </head>
      <body className={inter.className}>
        <ThemeProvider>
          {children}
          {/* Avoid hardcoding theme; inherit from html.dark or read via useTheme */}
          <BubbleScreen preContext="Help 6th grade in cbse Student learn about number system." />
        </ThemeProvider>
      </body>
    </html>
  );
}
