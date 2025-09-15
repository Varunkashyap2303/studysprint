import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { AuthProvider } from "@/components/features/auth/AuthProvider";
import "@mantine/core/styles.css";
import "@mantine/dropzone/styles.css";
import { MantineProvider, ColorSchemeScript } from "@mantine/core";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "StudySprint - Learning that fits every brain",
  description: "A study companion for individuals with ADHD",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <MantineProvider defaultColorScheme="light">
          <AuthProvider>
            <Header />
            {children}
            <Footer />
          </AuthProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
