"use client";
import React from "react";
import Link from "next/link";

export default function Header() {
  return (
    <header className="flex justify-between items-center p-6 max-w-6xl mx-auto border-b border-gray-200">
      <div className="text-2xl font-bold text-orange-500/80">
        <Link href="/">StudySprint</Link>
      </div>
      <nav className="hidden md:flex gap-8">
        <Link
          href="/"
          className="text-gray-600 hover:text-orange-500/80 transition-colors"
        >
          Home
        </Link>
        {/* <Link
          href="/TaskBreakdown"
          className="text-gray-600 hover:text-orange-500/80 transition-colors"
        >
          Study Sprint Sessions
        </Link> */}
        <Link
          href="/StudySprint"
          className="text-gray-600 hover:text-orange-500/80 transition-colors"
        >
          Study Sprint Sessions
        </Link>
        <Link
          href="/BTSPackage"
          className="text-gray-600 hover:text-orange-500/80 transition-colors"
        >
          BTS Package
        </Link>
      </nav>
    </header>
  );
}
