import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./contexts/AuthContext";
import AuroraBackground from "./components/ui/aurora-background";
import NavigationComponent from "./components/Navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RecipeShare - Discover & Share Amazing Recipes",
  description: "A modern platform to discover, create, and share delicious recipes with the community",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased selection:bg-violet-500/20`}>        
        <AuroraBackground />
        <AuthProvider>
          <div className="relative z-10">
            <NavigationComponent />
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
