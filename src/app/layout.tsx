import "@fontsource-variable/dm-sans";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
export const metadata = {
  title: "Medique · Outpatient desk",
  description: "Hospital registration and queue management",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
