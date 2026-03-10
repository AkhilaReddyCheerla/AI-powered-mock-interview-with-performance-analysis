import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"] });
console.log("KEY:", process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);


export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          <Toaster />
          <ThemeProvider attribute="class" defaultTheme="white">
            {children}
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
