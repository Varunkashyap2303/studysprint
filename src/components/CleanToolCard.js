import { Button } from "./ui/button";

export function CleanToolCard({
  title,
  description,
  status,
  icon: Icon,
  backgroundColor,
  onClick,
}) {
  const getStatusText = (s) => {
    switch (s) {
      case "Not Started":
        return "Not Started";
      case "Started":
        return "In Progress";
      case "Finished":
        return "Done";
      default:
        return "Not Started";
    }
  };

  const getStatusColor = (s) => {
    switch (s) {
      case "Not Started":
        return "var(--gray-500)";
      case "Started":
        return "var(--progress-yellow)";
      case "Finished":
        return "var(--success-green)";
      default:
        return "var(--gray-500)";
    }
  };

  return (
    <div
      className="group cursor-pointer rounded-2xl p-6 shadow-sm border border-gray-100/50
                 hover:shadow-md hover:-translate-y-1 transition-all duration-300 ease-out
                 flex flex-col items-center text-center space-y-5 h-72 w-full max-w-64"
      style={{ backgroundColor }}
      onClick={onClick}
    >
      {/* Icon */}
      <div className="flex-shrink-0 mt-2">
        <div
          className="w-14 h-14 rounded-xl bg-white/90 flex items-center justify-center shadow-sm 
                        group-hover:shadow-md transition-shadow duration-300"
        >
          <Icon className="h-7 w-7" style={{ color: "#4A5568" }} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between w-full">
        <div className="space-y-3">
          {/* Title */}
          <h3 className="text-lg font-semibold text-gray-900 leading-tight">
            {title}
          </h3>

          {/* Status */}
          <div
            className="text-xs font-medium uppercase tracking-wide"
            style={{ color: getStatusColor(status) }}
          >
            {getStatusText(status)}
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed px-1">
            {description}
          </p>
        </div>

        {/* CTA Button */}
        <Button
          className="w-full mt-4 text-white border-0 shadow-sm hover:shadow-md 
                     transition-all duration-200 rounded-lg py-2.5 text-sm font-medium
                     group-hover:scale-[1.02]"
          style={{
            backgroundColor: "var(--orange-500)",
            borderRadius: "0.5rem",
          }}
        >
          Begin
        </Button>
      </div>
    </div>
  );
}
