"use client";

import { useState } from "react";
import { FeatureSection } from "@/components/FeatureSection";
import { ProgressTracker } from "@/components/ProgressTracker"; // 若未使用可移除
import { SelfAdvocacyTool } from "@/components/SelfAdvocacyTool";
import { SupportNetworkTool } from "@/components/SupportNEtworkTool";
import { GoalSettingTool } from "@/components/GoalSettingTool";
import { SuperPowerTool } from "@/components/SuperPowerTool";
// import { FloatingParticles } from "@/components/FloatingParticles";
import { PDFExportButton } from "@/components/PDFExportButton";
import {
  BookOpen,
  CheckCircle,
  MessageSquare,
  Users,
  Target,
  Zap,
  Trophy,
} from "lucide-react";

// type ToolType =
//   | "package"
//   | "self-advocacy"
//   | "support-network"
//   | "goal-setting"
//   | "super-power";

// interface PackageItem {
//   id: string;
//   title: string;
//   description: string;
//   status: "Not Started" | "Started" | "Finished";
//   tool: ToolType;
//   icon: any;
//   backgroundColor: string;
// }

const packageItems = [
  {
    id: "1",
    title: "Self-Advocacy",
    description:
      "Build confidence in communicating your needs clearly and effectively",
    status: "Not Started",
    tool: "self-advocacy",
    icon: MessageSquare,
    backgroundColor: "#EBF8FF",
  },
  {
    id: "2",
    title: "Support Network",
    description: "Create your personal circle of helpful people and resources",
    status: "Not Started",
    tool: "support-network",
    icon: Users,
    backgroundColor: "#E6FFFA",
  },
  {
    id: "3",
    title: "Goal-Setting",
    description: "Learn to set achievable goals and create actionable steps",
    status: "Not Started",
    tool: "goal-setting",
    icon: Target,
    backgroundColor: "#FFF7ED",
  },
  {
    id: "4",
    title: "Find My Strengths",
    description: "Discover your unique talents and learn how to leverage them",
    status: "Not Started",
    tool: "super-power",
    icon: Zap,
    backgroundColor: "#FAF5FF",
  },
];

// export const metadata = {
//   title: "StudySprint – Success Package",
//   description: "Your ADHD-friendly toolkit for academic success.",
// };

export default function BTSPackagePage() {
  const [currentTool, setCurrentTool] = useState("package");
  const completedCount = packageItems.filter(
    (i) => i.status === "Finished"
  ).length;

  const navigateToTool = (tool) => setCurrentTool(tool);
  const backToPackage = () => setCurrentTool("package");

  if (currentTool === "self-advocacy")
    return <SelfAdvocacyTool onBack={backToPackage} />;
  if (currentTool === "support-network")
    return <SupportNetworkTool onBack={backToPackage} />;
  if (currentTool === "goal-setting")
    return <GoalSettingTool onBack={backToPackage} />;
  if (currentTool === "super-power")
    return <SuperPowerTool onBack={backToPackage} />;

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

        {/* Dynamic floating particles */}
        {/* <FloatingParticles count={12} colorScheme="mixed" density="medium" /> */}

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Logo/Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-lg mb-8 hover:scale-105 transition-transform duration-300">
            <BookOpen
              className="h-8 w-8"
              style={{ color: "var(--orange-500)" }}
            />
          </div>

          {/* Main Title */}
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            StudySprint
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
        {/* Dynamic floating particles for progress section */}
        {/* <FloatingParticles count={8} colorScheme="cool" density="light" /> */}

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
                    {Math.round((completedCount / packageItems.length) * 100)}%
                  </div>
                  <div className="text-sm text-gray-500">Progress</div>
                </div>
              </div>

              {/* Progress Bar and Export Section */}
              <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6 flex-1 max-w-2xl">
                {/* Overall Progress Bar */}
                <div className="flex-1 min-w-64">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Overall Progress
                    </span>
                    <span className="text-sm text-gray-500">
                      {completedCount} of {packageItems.length}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        backgroundColor: "var(--orange-500)",
                        width: `${
                          (completedCount / packageItems.length) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* PDF Export Button */}
                <div className="flex-shrink-0">
                  {/* <PDFExportButton
                    packageItems={packageItems}
                    completedCount={completedCount}
                  /> */}
                </div>
              </div>
            </div>
          </div>

          {/* Tool Progress Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {packageItems.map((item, index) => {
              const isCompleted = item.status === "Finished";
              const isStarted = item.status === "Started";
              const IconComponent = item.icon;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 cursor-pointer
                           hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
                  onClick={() => navigateToTool(item.tool)}
                >
                  {/* Tool Icon & Status */}
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300"
                      style={{ backgroundColor: item.backgroundColor }}
                    >
                      <IconComponent className="h-6 w-6 text-gray-700" />
                    </div>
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

        {/* Dynamic floating particles */}
        {/* <FloatingParticles count={15} colorScheme="mixed" density="medium" /> */}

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
          <div className="space-y-24">
            {packageItems.map((item, index) => (
              <div
                key={item.id}
                className="animate-in slide-in-from-bottom duration-700"
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <FeatureSection
                  title={item.title}
                  description={item.description}
                  status={item.status}
                  icon={item.icon}
                  backgroundColor={item.backgroundColor}
                  isReversed={index % 2 === 1}
                  onClick={() => navigateToTool(item.tool)}
                />
                {index < packageItems.length - 1 && (
                  <div className="mt-24">
                    <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom CTA Section */}
          <div className="relative text-center mt-24 py-16 bg-gray-50 rounded-2xl overflow-hidden">
            {/* CTA section floating elements */}
            {/* <FloatingParticles count={6} colorScheme="warm" density="light" /> */}

            <div className="relative max-w-2xl mx-auto space-y-6 z-10">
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
                  {completedCount} of {packageItems.length} tools completed
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
