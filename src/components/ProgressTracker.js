import { Trophy } from "lucide-react";

export function ProgressTracker({ completedCount, totalCount, items }) {
  const getMotivationalMessage = () => {
    if (completedCount === 0) {
      return "Your success journey begins with a single step. Choose any tool to get started.";
    } else if (completedCount < totalCount) {
      return "Great progress! Each completed step builds your confidence and skills.";
    } else {
      return "Congratulations! You've built a complete toolkit for academic success.";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Finished":
        return "✓";
      case "Started":
        return "→";
      default:
        return "○";
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case "Finished":
        return { backgroundColor: "var(--success-green)", color: "white" };
      case "Started":
        return { backgroundColor: "var(--progress-yellow)", color: "white" };
      default:
        return { backgroundColor: "var(--orange-500)", color: "white" };
    }
  };

  return (
    <div className="py-6 px-4 bg-white border-b border-gentle">
      <div className="max-w-4xl mx-auto">
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center space-x-3">
            <Trophy
              className="h-6 w-6 animate-gentle-float"
              style={{ color: "var(--orange-500)" }}
            />
            <h3 className="text-xl font-semibold text-warm-gray">
              Progress: {completedCount} of {totalCount} steps completed
            </h3>
          </div>

          {/* Simple Progress Visualization */}
          <div className="flex justify-center items-center space-x-3">
            {items.map((item, index) => {
              const statusStyle = getStatusBg(item.status);
              return (
                <div key={item.id} className="flex items-center">
                  <div className="text-center">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-lg shadow-md transition-all duration-300"
                      style={statusStyle}
                    >
                      {getStatusIcon(item.status)}
                    </div>
                    <p className="text-xs mt-2 font-medium text-soft-gray">
                      {item.title.split(" ")[0]}
                    </p>
                  </div>

                  {/* Connection line */}
                  {index < items.length - 1 && (
                    <div className="flex items-center mx-3">
                      <div
                        className="h-0.5 w-8 rounded-full transition-all duration-500"
                        style={{
                          backgroundColor:
                            index < completedCount
                              ? "var(--success-green)"
                              : "var(--gray-300)",
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl p-4 max-w-2xl mx-auto">
            <p className="text-base font-medium text-warm-gray">
              {getMotivationalMessage()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
