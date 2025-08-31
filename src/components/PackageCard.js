import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function PackageCard({
  title,
  description,
  status,
  illustrationUrl,
  onClick,
  colorTheme,
}) {
  const getThemeColors = (theme) => {
    switch (theme) {
      case "advocacy":
        return {
          primary: "var(--soft-blue)",
          light: "var(--soft-blue-light)",
          background: "var(--soft-blue-bg)",
        };
      case "support":
        return {
          primary: "var(--soft-teal)",
          light: "var(--soft-teal-light)",
          background: "var(--soft-teal-bg)",
        };
      case "goals":
        return {
          primary: "var(--orange-500)",
          light: "var(--orange-100)",
          background: "var(--orange-50)",
        };
      case "superpower":
        return {
          primary: "var(--soft-lavender)",
          light: "var(--soft-lavender-light)",
          background: "var(--soft-lavender-bg)",
        };
      default:
        return {
          primary: "var(--orange-500)",
          light: "var(--orange-100)",
          background: "var(--orange-50)",
        };
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Not Started":
        return {
          text: "Ready to Begin",
          backgroundColor: "var(--orange-50)",
          color: "var(--ready-orange)",
          borderColor: "var(--orange-300)",
        };
      case "Started":
        return {
          text: "In Progress",
          backgroundColor: "#FEF3C7",
          color: "var(--progress-yellow)",
          borderColor: "#FCD34D",
        };
      case "Finished":
        return {
          text: "Well Done!",
          backgroundColor: "var(--soft-mint-bg)",
          color: "var(--success-green)",
          borderColor: "var(--soft-mint-light)",
        };
      default:
        return {
          text: "Ready to Begin",
          backgroundColor: "var(--orange-50)",
          color: "var(--ready-orange)",
          borderColor: "var(--orange-300)",
        };
    }
  };

  const getButtonText = (status) => {
    switch (status) {
      case "Not Started":
        return "Let's Begin";
      case "Started":
        return "Continue Journey";
      case "Finished":
        return "Review & Celebrate";
      default:
        return "Let's Begin";
    }
  };

  const colors = getThemeColors(colorTheme);
  const statusBadge = getStatusBadge(status);
  const buttonText = getButtonText(status);

  return (
    <Card
      className="group cursor-pointer border-2 hover:shadow-lg hover:scale-[1.02] transition-all duration-500 ease-out transform-gpu relative overflow-hidden animate-soft-glow"
      style={{
        backgroundColor: colors.background,
        borderColor: colors.light,
        width: "320px",
        height: "420px",
      }}
      onClick={onClick}
    >
      {/* Subtle corner accent */}
      <div
        className="absolute top-0 right-0 w-12 h-12 transform rotate-45 translate-x-6 -translate-y-6 opacity-20"
        style={{ backgroundColor: colors.primary }}
      />

      {/* Card Content */}
      <div className="relative p-6 h-full flex flex-col">
        {/* Illustration */}
        <div className="text-center mb-4">
          <div className="w-24 h-24 mx-auto mb-4 rounded-xl overflow-hidden shadow-md group-hover:scale-105 transition-transform duration-500">
            <ImageWithFallback
              src={illustrationUrl}
              alt={`${title} illustration`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Status Badge */}
          <Badge
            className="text-sm px-3 py-1 rounded-full shadow-sm border mb-4"
            style={{
              backgroundColor: statusBadge.backgroundColor,
              color: statusBadge.color,
              borderColor: statusBadge.borderColor,
            }}
          >
            {statusBadge.text}
          </Badge>
        </div>

        {/* Title */}
        <CardHeader className="p-0 text-center mb-2">
          <CardTitle
            className="text-xl mb-2 group-hover:scale-105 transition-transform duration-500"
            style={{ color: colors.primary }}
          >
            {title}
          </CardTitle>
        </CardHeader>

        {/* Content */}
        <CardContent className="p-0 flex-1 flex flex-col justify-between">
          <CardDescription
            className="text-base leading-relaxed mb-6 text-center flex-1"
            style={{ color: "var(--gray-600)" }}
          >
            {description}
          </CardDescription>

          {/* Action Button */}
          <Button
            className="w-full text-white border-0 shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-300 ease-out transform-gpu rounded-xl"
            style={{ backgroundColor: colors.primary, minHeight: "44px" }}
            size="lg"
          >
            {buttonText}
          </Button>
        </CardContent>
      </div>
    </Card>
  );
}
