"use client";

import { FileDown } from "lucide-react";
import { Button } from "./ui/button";

export function PDFExportButton({ packageItems, completedCount }) {
  const generatePDF = () => {
    // Create a new window for the PDF content
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const progressPercentage = Math.round(
      (completedCount / packageItems.length) * 100
    );
    const currentDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // HTML content for the PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>StudySprint Success Package - Learning Journey Report</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #2D3748; background: #FAFBFC; padding: 40px; }
          .container { max-width: 800px; margin: 0 auto; background: white; border-radius: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden; }
          .header { background: linear-gradient(135deg, #F97316, #FB923C); color: white; padding: 40px; text-align: center; }
          .header h1 { font-size: 32px; font-weight: 700; margin-bottom: 8px; }
          .header p { font-size: 18px; opacity: 0.9; }
          .content { padding: 40px; }
          .progress-overview { background: #F7FAFC; border-radius: 12px; padding: 30px; margin-bottom: 40px; text-align: center; }
          .progress-stats { display: flex; justify-content: center; gap: 60px; margin-bottom: 20px; }
          .stat { text-align: center; }
          .stat-number { font-size: 36px; font-weight: 700; color: #F97316; margin-bottom: 4px; }
          .stat-label { font-size: 14px; color: #718096; text-transform: uppercase; letter-spacing: 0.5px; }
          .progress-bar { width: 100%; height: 12px; background: #E2E8F0; border-radius: 6px; overflow: hidden; margin: 20px 0; }
          .progress-fill { height: 100%; background: linear-gradient(90deg, #F97316, #FB923C); border-radius: 6px; width: ${progressPercentage}%; transition: width 0.3s ease; }
          .tools-section h2 { font-size: 24px; font-weight: 600; margin-bottom: 24px; color: #2D3748; }
          .tool-card { border: 1px solid #E2E8F0; border-radius: 12px; padding: 24px; margin-bottom: 20px; display: flex; align-items: center; gap: 20px; }
          .tool-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #4A5568; }
          .tool-info { flex: 1; }
          .tool-title { font-size: 18px; font-weight: 600; margin-bottom: 4px; color: #2D3748; }
          .tool-description { font-size: 14px; color: #718096; margin-bottom: 8px; }
          .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }
          .status-completed { background: #ECFDF5; color: #047857; }
          .status-started { background: #FEF3C7; color: #92400E; }
          .status-not-started { background: #F3F4F6; color: #6B7280; }
          .status-icon { width: 24px; height: 24px; margin-left: auto; }
          .footer { margin-top: 40px; padding-top: 30px; border-top: 1px solid #E2E8F0; text-align: center; color: #718096; }
          .achievements { background: #FFF7ED; border-radius: 12px; padding: 20px; margin: 30px 0; text-align: center; }
          .achievement-title { font-size: 18px; font-weight: 600; color: #F97316; margin-bottom: 8px; }
          @media print { body { padding: 20px; } .container { box-shadow: none; border: 1px solid #E2E8F0; } }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>StudySprint Success Package</h1>
            <p>Learning Journey Report</p>
          </div>
          
          <div class="content">
            <div class="progress-overview">
              <div class="progress-stats">
                <div class="stat">
                  <div class="stat-number">${completedCount}/4</div>
                  <div class="stat-label">Tools Completed</div>
                </div>
                <div class="stat">
                  <div class="stat-number">${progressPercentage}%</div>
                  <div class="stat-label">Overall Progress</div>
                </div>
              </div>
              <div class="progress-bar">
                <div class="progress-fill"></div>
              </div>
              <p style="color: #718096; margin-top: 10px;">Generated on ${currentDate}</p>
            </div>

            ${
              completedCount > 0
                ? `
            <div class="achievements">
              <div class="achievement-title">🎉 Achievements Unlocked!</div>
              <p>You've completed ${completedCount} ${
                    completedCount === 1 ? "tool" : "tools"
                  } in your success journey. Keep up the great work!</p>
            </div>
            `
                : ""
            }

            <div class="tools-section">
              <h2>Your Learning Toolkit</h2>
              ${packageItems
                .map((item, index) => {
                  const statusClass =
                    item.status === "Finished"
                      ? "status-completed"
                      : item.status === "Started"
                      ? "status-started"
                      : "status-not-started";
                  const bgColor =
                    index === 0
                      ? "#EBF8FF"
                      : index === 1
                      ? "#E6FFFA"
                      : index === 2
                      ? "#FFF7ED"
                      : "#FAF5FF";
                  const statusIcon =
                    item.status === "Finished"
                      ? "✓"
                      : item.status === "Started"
                      ? "⏳"
                      : "○";
                  return `
                  <div class="tool-card">
                    <div class="tool-icon" style="background-color: ${bgColor};">
                      ${
                        index === 0
                          ? "💬"
                          : index === 1
                          ? "👥"
                          : index === 2
                          ? "🎯"
                          : "⚡"
                      }
                    </div>
                    <div class="tool-info">
                      <div class="tool-title">${item.title}</div>
                      <div class="tool-description">${item.description}</div>
                      <span class="status-badge ${statusClass}">${
                    item.status
                  }</span>
                    </div>
                    <div class="status-icon">${statusIcon}</div>
                  </div>
                `;
                })
                .join("")}
            </div>

            <div class="footer">
              <p><strong>StudySprint Success Package</strong> • Building skills for academic success</p>
              <p style="margin-top: 8px; font-size: 12px;">
                This toolkit helps students develop essential skills: self-advocacy, support networks, goal-setting, and strength recognition.
              </p>
            </div>
          </div>
        </div>

        <script>
          // Auto-print when page loads
          window.onload = function() {
            setTimeout(function() { window.print(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <Button
      onClick={generatePDF}
      variant="outline"
      className="flex items-center space-x-2 hover:bg-orange-50 hover:border-orange-200 transition-colors"
    >
      <FileDown className="h-4 w-4" />
      <span>Export Progress PDF</span>
    </Button>
  );
}
