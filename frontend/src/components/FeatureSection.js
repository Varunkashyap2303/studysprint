import { Button } from "./ui/button";

export function FeatureSection({
  title,
  description,
  status,
  icon,
  iconUrl,
  backgroundColor,
  isReversed = false,
  onClick,
}) {
  const getStatusText = (s) => {
    switch (s) {
      case "Not Started":
        return "Ready to begin";
      case "Started":
        return "In progress";
      case "Finished":
        return "Completed";
      default:
        return "Ready to begin";
    }
  };

  const getStatusColor = (s) => {
    switch (s) {
      case "Not Started":
        return "var(--orange-500)";
      case "Started":
        return "var(--progress-yellow)";
      case "Finished":
        return "var(--success-green)";
      default:
        return "var(--orange-500)";
    }
  };

  const getContentDetails = (t) => {
    const details = {
      "Self-Advocacy": {
        subtitle: "Communicate with confidence",
        longDescription:
          "Learn to express your needs clearly and advocate for yourself in academic settings. This tool helps you practice important conversations and build confidence.",
        benefits:
          "Perfect for students who want to improve their communication skills and feel more confident in academic situations.",
      },
      "Support Network": {
        subtitle: "Build meaningful connections",
        longDescription:
          "Create a strong network of people who can help you succeed. Map out your support system and learn how to maintain these important relationships.",
        benefits:
          "Essential for students who want to build lasting relationships and create a reliable support system.",
      },
      "Goal-Setting": {
        subtitle: "Turn dreams into achievable steps",
        longDescription:
          "Set realistic goals and create actionable plans to achieve them. Learn proven strategies for breaking down big goals into manageable tasks.",
        benefits:
          "Great for students who want to stay motivated and see consistent progress toward their academic goals.",
      },
      "Find My Strengths": {
        subtitle: "Discover what makes you unique",
        longDescription:
          "Identify your natural talents and learn how to use them effectively. Understand your unique abilities and how they can help you succeed.",
        benefits:
          "Perfect for students who want to understand themselves better and leverage their natural strengths.",
      },
    };
    return details[t] || details["Self-Advocacy"];
  };

  const contentDetails = getContentDetails(title);

  const contentSection = (
    <div className="flex flex-col justify-center space-y-8 px-4 lg:px-0">
      <div className="space-y-6">
        <div>
          <h3 className="text-4xl font-bold text-gray-900 mb-3">{title}</h3>
          <p className="text-xl text-gray-600 font-medium">
            {contentDetails.subtitle}
          </p>
        </div>

        <p className="text-lg text-gray-600 leading-relaxed">
          {contentDetails.longDescription}
        </p>

        <p className="text-base text-gray-500">{contentDetails.benefits}</p>
      </div>

      <div className="flex items-center space-x-4">
        <Button
          onClick={onClick}
          className="text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
          style={{ backgroundColor: "var(--orange-500)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--orange-600)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "var(--orange-500)";
          }}
        >
          Start {title}
        </Button>

        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: getStatusColor(status) }}
          />
          <span>{getStatusText(status)}</span>
        </div>
      </div>
    </div>
  );

  const visualSection = (
    <div className="flex items-center justify-center px-4 lg:px-0">
      <div
        className="relative w-full max-w-md h-80 rounded-3xl shadow-xl border border-gray-100 overflow-hidden cursor-pointer hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group"
        style={{ backgroundColor }}
        onClick={onClick}
      >
        {/* Mock window chrome */}
        <div className="absolute top-0 left-0 right-0 h-12 bg-white/95 backdrop-blur-sm border-b border-white/30 flex items-center px-6">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-400 group-hover:bg-red-500 transition-colors"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400 group-hover:bg-yellow-500 transition-colors"></div>
            <div className="w-3 h-3 rounded-full bg-green-400 group-hover:bg-green-500 transition-colors"></div>
          </div>
          <div className="flex-1 text-center">
            <span className="text-sm text-gray-700 font-medium">{title}</span>
          </div>
        </div>

        {/* Main interface content */}
        <div className="absolute top-12 bottom-0 left-0 right-0 flex flex-col items-center justify-center p-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg w-full border border-white/50 group-hover:scale-105 transition-transform duration-300">
            <div className="text-center space-y-4">
              {/* Icon with animated background */}
              <div className="relative">
                <div
                  className="items-center justify-center rounded-2xl mx-auto flex shadow-md group-hover:shadow-lg transition-shadow duration-300 "
                  // style={{ backgroundColor: getStatusColor(status) }}
                >
                  <img src={iconUrl} className="h-30 w-30" />
                </div>
                {/* <div
                    className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-300"
                    style={{ backgroundColor: getStatusColor(status) }}
                  ></div> */}
                {status !== "Not Started" && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-bold text-gray-900">{title}</h4>
                <p className="text-sm text-gray-600 font-medium">
                  {getStatusText(status)}
                </p>

                {/* Progress indicator */}
                <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      backgroundColor: getStatusColor(status),
                      width:
                        status === "Finished"
                          ? "100%"
                          : status === "Started"
                          ? "60%"
                          : "0%",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Floating action indicator */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg">
              Click to start →
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 items-center">
      <div className={`${isReversed ? "lg:order-2" : ""}`}>{visualSection}</div>
      <div className={`${isReversed ? "lg:order-1" : ""}`}>
        {contentSection}
      </div>
    </div>
  );
}
