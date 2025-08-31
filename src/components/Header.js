"use client";
import React from "react";
import Link from "next/link";
import logo from "@/assets/logo.jpeg";
import Image from "next/image";

export default function Header() {
  return (
    <header className="flex justify-between items-center p-6 max-w-6xl mx-auto">
      <div className="text-2xl font-bold text-orange-500/80">
        <Link href="/">StudySprint</Link>
      </div>
      <Image
        src={logo}
        alt="StudySprint Logo"
        width={64}
        height={64}
        className="h-16 w-16"
      />
      <nav className="hidden md:flex gap-8">
        <Link
          href="#about"
          className="text-gray-600 hover:text-orange-500/80 transition-colors"
        >
          About
        </Link>
        <Link
          href="#features"
          className="text-gray-600 hover:text-orange-500/80 transition-colors"
        >
          Features
        </Link>
      </nav>
    </header>
  );
}
