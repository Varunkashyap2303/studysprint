"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { FeatureSection } from "@/components/features/bts-package/FeatureSection";
import { SelfAdvocacyTool } from "@/components/features/bts-package/SelfAdvocacyTool";
import { NetworkTool } from "@/components/features/bts-package/NetworkTool";
import { GoalSettingTool } from "@/components/features/bts-package/GoalSettingTool";
import { SuperPowerTool } from "@/components/features/bts-package/SuperPowerTool";
import {
  CheckCircle,
  MessageSquare,
  Users,
  Target,
  Zap,
  Trophy,
  Shield
} from "lucide-react";

const InitialItems = [
  {
    id: "1",
    title: "Self-Advocacy",
    description:
      "Build confidence in communicating your needs clearly and effectively",
    status: "Not Started",
    tool: "self-advocacy",
    icon: MessageSquare,
    iconUrl: "/selfAdvocacy.svg",
    backgroundColor: "#EBF8FF",
  },
  {
    id: "2",
    title: "Support Network",
    description: "Create your personal circle of helpful people and resources",
    status: "Not Started",
    tool: "support-network",
    icon: Users,
    iconUrl: "/supportNetwork.svg",
    backgroundColor: "#E6FFFA",
  },
  {
    id: "3",
    title: "Goal-Setting",
    description: "Learn to set achievable goals and create actionable steps",
    status: "Not Started",
    tool: "goal-setting",
    icon: Target,
    iconUrl: "/goal.svg",
    backgroundColor: "#FFF7ED",
  },
  {
    id: "4",
    title: "Find My Strengths",
    description: "Discover your unique talents and learn how to leverage them",
    status: "Not Started",
    tool: "super-power",
    icon: Zap,
    iconUrl: "/strength.svg",
    backgroundColor: "#FAF5FF",
  },
];

export default function BTSPackagePage() {
  const [items, setItems] = useState(InitialItems);
  const completedCount = items.filter((i) => i.status === "Finished").length;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentTool = searchParams.get("tool") ?? "package";

  const backToPackage = () => {
    router.push(pathname, { scroll: false });
  };

  // start status
  const navigateToTool = (tool) => {
    if (getStatus(tool) === "Not Started") updateStatus(tool, "Started");

    const params = new URLSearchParams(searchParams);
    params.set("tool", tool);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem("btsp_items") : null;
    if (saved) setItems(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined")
      localStorage.setItem("btsp_items", JSON.stringify(items));
  }, [items]);

  const getStatus = (tool) =>
    items.find((i) => i.tool === tool)?.status ?? "Not Started";

  const updateStatus = (tool, next) => {
    setItems((prev) =>
      prev.map((i) => (i.tool === tool ? { ...i, status: next } : i))
    );
  };
  if (currentTool === "self-advocacy")
    return (
      <SelfAdvocacyTool
        status={getStatus("self-advocacy")}
        onComplete={() => updateStatus("self-advocacy", "Finished")}
        onBack={backToPackage}
      />
    );

  if (currentTool === "support-network")
    return (
      <NetworkTool
        status={getStatus("support-network")}
        onComplete={() => updateStatus("support-network", "Finished")}
        onBack={backToPackage}
      />
    );

  if (currentTool === "goal-setting")
    return (
      <GoalSettingTool
        status={getStatus("goal-setting")}
        onComplete={() => updateStatus("goal-setting", "Finished")}
        onBack={backToPackage}
      />
    );

  if (currentTool === "super-power")
    return (
      <SuperPowerTool
        status={getStatus("super-power")}
        onComplete={() => updateStatus("super-power", "Finished")}
        onBack={backToPackage}
      />
    );

  return (
    <div className="min-h-screen bg-calm-background">
      {/* Modern Hero Section */}
      <div className="relative py-20 px-4 overflow-hidden bg-gradient-to-br from-gray-50 to-white">
        {/* Enhanced Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Large background circles */}
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-orange-100 opacity-25 gentle-spin"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-blue-100 opacity-20 float-2"></div>
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Logo/Icon */}
          {/* <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-lg mb-8 hover:scale-105 transition-transform duration-300">
            <BookOpen
              className="h-8 w-8"
              style={{ color: "var(--orange-500)" }}
            />
          </div> */}

          {/* Main Title */}
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Back to School
            <span
              className="block text-4xl md:text-5xl font-semibold mt-2"
              style={{ color: "var(--orange-500)" }}
            >
              Success Package
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Build the essential skills you need to thrive in school and beyond.
            Your personalized toolkit for academic success.
          </p>

          {/* Stats or badges */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              <span>4 Interactive Tools</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-blue-400"></div>
              <span>Self-Paced Learning</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-purple-400"></div>
              <span>ADHD-Friendly Design</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modern Progress Section */}
      <div className="relative py-16 px-4 bg-gray-50/50 overflow-hidden">
        <div className="relative max-w-6xl mx-auto z-10">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Your Learning Journey
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Progress through each tool at your own pace. Every step builds on
              the last to create your complete success toolkit.
            </p>
          </div>

          {/* Progress Overview Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-12">
            <div className="flex flex-col lg:flex-row items-center justify-between space-y-6 lg:space-y-0">
              {/* Progress Stats */}
              <div className="flex items-center space-x-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {completedCount}/4
                  </div>
                  <div className="text-sm text-gray-500">Tools Completed</div>
                </div>
                <div className="w-px h-12 bg-gray-200"></div>
                <div className="text-center">
                  <div
                    className="text-3xl font-bold"
                    style={{ color: "var(--orange-500)" }}
                  >
                    {Math.round((completedCount / items.length) * 100)}%
                  </div>
                  <div className="text-sm text-gray-500">Progress</div>
                </div>
              </div>

              {/* Progress Bar and Export Section */}
              <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6 flex-1 w-full lg:max-w-2xl">
                {/* Overall Progress Bar */}
                <div className="flex-1 w-full md:px-8">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Overall Progress
                    </span>
                    <span className="text-sm text-gray-500">
                      {completedCount} of {items.length}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        backgroundColor: "var(--orange-500)",
                        width: `${(completedCount / items.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="flex-shrink-0"></div>
              </div>
            </div>
          </div>

          {/* Tool Progress Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {items.map((item, index) => {
              const isCompleted = item.status === "Finished";
              const isStarted = item.status === "Started";
              // const SmallIcon = item.icon;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 cursor-pointer
                           hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
                  onClick={() => navigateToTool(item.tool)}
                  style={{ backgroundColor: item.backgroundColor }}
                >
                  {/* Tool Icon & Status */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      {isCompleted && (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      )}
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: isCompleted
                            ? "#10B981"
                            : isStarted
                            ? "#F59E0B"
                            : "#E5E7EB",
                        }}
                      />
                    </div>
                  </div>

                  {/* Tool Info */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-gray-900">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {item.description}
                    </p>

                    {/* Status Badge */}
                    <div className="pt-2">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: isCompleted
                            ? "#ECFDF5"
                            : isStarted
                            ? "#FEF3C7"
                            : "#F3F4F6",
                          color: isCompleted
                            ? "#047857"
                            : isStarted
                            ? "#92400E"
                            : "#6B7280",
                        }}
                      >
                        {isCompleted
                          ? "Completed"
                          : isStarted
                          ? "In Progress"
                          : "Not Started"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Heyfocus-Inspired Feature Sections */}
      <div className="relative py-16 px-4 bg-white overflow-hidden">
        {/* Floating background elements for feature sections */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Large gentle background circles */}
          <div className="floating-circle w-48 h-48 bg-gradient-to-br from-orange-100 to-yellow-100 opacity-8 top-32 right-20 gentle-spin"></div>
          <div className="floating-circle w-56 h-56 bg-gradient-to-br from-blue-100 to-teal-100 opacity-6 bottom-40 left-10 float-2"></div>
        </div>

        <div className="relative max-w-7xl mx-auto z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-semibold text-gray-900 mb-6">
              Choose Your Next Step
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Each tool is designed to help you build confidence and essential
              skills for academic success. Start with any tool that resonates
              with you.
            </p>
          </div>

          {/* Alternating Feature Sections */}
          <div className="space-y-24 px-4">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="animate-in slide-in-from-bottom duration-700"
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <FeatureSection
                  title={item.title}
                  description={item.description}
                  status={item.status}
                  iconUrl={item.iconUrl}
                  backgroundColor={item.backgroundColor}
                  isReversed={index % 2 === 1}
                  onClick={() => navigateToTool(item.tool)}
                />
                {index < items.length - 1 && (
                  <div className="mt-24">
                    <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom CTA Section */}
          <div className="relative text-center mt-24 py-16 bg-gray-50 rounded-2xl overflow-hidden">
            <div className="relative max-w-2xl mx-auto space-y-6 z-10 px-4">
              <h3 className="text-2xl font-semibold text-gray-900">
                Ready to Start Your Success Journey?
              </h3>
              <p className="text-lg text-gray-600">
                Take your time and complete each step at your own pace. Every
                small step counts toward your success.
              </p>
              <div className="flex justify-center space-x-4 pt-4">
                <Trophy className="h-6 w-6 text-orange-500" />
                <span className="text-lg font-medium text-gray-700">
                  {completedCount} of {items.length} tools completed
                </span>
              </div>
            </div>
          </div>
          {/* Trust Section */}
          <section className="py-16 px-6 max-w-4xl mx-auto text-center">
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
        </div>
      </div>
    </div>
  );
}
