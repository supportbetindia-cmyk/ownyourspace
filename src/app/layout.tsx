import type { Metadata } from "next";
import { Anton, Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import "./globals.css";

import { ScrollProgress } from "@/components/scroll-progress";
import { SmoothScroll } from "@/components/smooth-scroll";
import { PageTransition } from "@/components/page-transition";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Office Space for Rent in Noida | OwnYourSpace",
  description:
    "Find office space for rent in Noida based on your location, budget, carpet area, furnishing and amenities. Explore available spaces with OwnYourSpace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ScrollProgress />
        {/* <SmoothScroll /> */}
        <ClerkProvider appearance={{ theme: shadcn }}>
          <PageTransition>{children}</PageTransition>
        </ClerkProvider>
      </body>
    </html>
  );
}
