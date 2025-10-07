import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import hero from "@/assets/hero.jpeg";
import Image from "next/image";
import {
  CheckCircle,
  Users,
  Heart,
  Shield,
  BookOpen,
  Timer,
  Brain,
} from "lucide-react";
import Link from "next/link";
import ScrollToNextFab from "@/components/ui/scroll-behaviour/scroll-to-Fab";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-orange-25 to-white">
      {/* Hero Section */}
      <section
        id="hero"
        data-section
        data-lock="120"
        className="anchor-offset pt-8 pb-32 px-6 max-w-6xl mx-auto"
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Helping ADHD Students
              <span className="text-orange-400/85"> Succeed</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Every ADHD student deserves the tools and support to reach their
              full potential. We provide practical, research-backed strategies,
              guidance, and a supportive community to help you thrive
              academically and personally.
            </p>
            <div className="flex flex-col items-start space-y-4">
              <Button
                size="lg"
                className="bg-orange-400 hover:bg-orange-450 text-white px-8 py-4 text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <Link href="/BTSPackage">
                  Build your Back-to-School Package
                </Link>
              </Button>
              <Button
                size="lg"
                className="bg-orange-400 hover:bg-orange-450 text-white px-8 py-4 text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <Link href="/Iteration2/StudySprint">Start a Study Sprint</Link>
              </Button>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-3xl blur-3xl opacity-20"></div>
              <Image
                src={hero}
                alt="Happy diverse students celebrating success"
                className="relative z-10 rounded-3xl shadow-2xl w-full h-[400px] object-cover "
              />
            </div>
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section
        id="support"
        data-section
        data-lock="120"
        className="anchor-offset pt-12 py-20 px-6 bg-gradient-to-r from-amber-25 to-green-25"
      >
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How We Support You
          </h2>
          <p className="text-lg text-gray-600 mb-16 max-w-3xl mx-auto">
            Our comprehensive approach addresses every aspect of your academic
            journey, providing the tools and community you need to succeed.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Link href="/BTSPackage">
              <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-none shadow-lg">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-6 bg-blue-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                    <BookOpen className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Back-to-School Package
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Get organized before school starts with executive routines,
                    study guides, and preparation tips designed specifically for
                    ADHD minds.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/Iteration2/StudySprint">
              <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-none shadow-lg">
                <CardContent className="p-8 text-center relative">
                  <div className="w-16 h-16 mx-auto mb-6 bg-green-100 rounded-2xl flex items-center justify-center transition-transform duration-200">
                    <Timer className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Study Sprint Session
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Use short, focused sprints to tackle tasks effectively.
                    Includes built-in breaks and rewards to keep you motivated
                    and on track.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Card className="group hover:shadow-xl transition-all duration-300 border-none shadow-lg md:col-span-2 lg:col-span-1">
              <div className="relative">
                {" "}
                {/* anchor for the badge */}
                <CardContent className="p-8 text-center relative">
                  {/* Badge */}
                  <span
                    aria-label="Coming soon"
                    className="absolute top-2 right-2 select-none bg-gradient-to-r from-orange-500 to-amber-400 text-white text-[11px] font-semibold tracking-wide px-3 py-1 rounded-full shadow-sm pointer-events-none"
                  >
                    Coming soon!
                  </span>
                  <div className="w-16 h-16 mx-auto mb-6 bg-yellow-100 rounded-2xl flex items-center justify-center transition-transform duration-200">
                    <Brain className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Interactive Learning
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    Turn your study materials into interactive quizzes and
                    puzzles to reduce overwhelm and make learning fun and
                    engaging.
                  </p>
                </CardContent>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section
        id="trust"
        data-section
        data-lock="120"
        className="anchor-offset py-16 px-6 max-w-4xl mx-auto text-center"
      >
        <div className="bg-white rounded-3xl shadow-lg p-12 border border-gray-100">
          <div className="w-20 h-20 mx-auto mb-8 bg-green-100 rounded-full flex items-center justify-center">
            <Shield className="w-10 h-10 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Your Privacy is Safe
          </h3>
          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            No data shared with schools or parents without your consent. This is
            your safe space to learn and grow at your own pace.
          </p>
          <div className="inline-flex items-center gap-3 bg-green-50 px-6 py-3 rounded-full">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="font-semibold text-green-800">
              Student-Friendly & Private
            </span>
          </div>
        </div>
      </section>
      <ScrollToNextFab
        sectionIds={["hero", "support", "trust"]}
        hideOnLast={true}
      />
    </div>
  );
}
