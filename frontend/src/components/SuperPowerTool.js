import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { ArrowLeft, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { jsPDF } from "jspdf";

const strengths = [
  {
    name: "Creative Thinker",
    description:
      "You come up with unique ideas and see things from different perspectives",
    examples: [
      "Finding new ways to solve problems",
      "Creating original art or stories",
      "Making connections others don't see",
    ],
  },
  {
    name: "Detail-Oriented",
    description:
      "You notice things others might miss and care about getting things right",
    examples: [
      "Catching mistakes in your work",
      "Remembering important details",
      "Following instructions carefully",
    ],
  },
  {
    name: "Persistent",
    description: "You don't give up easily and keep working toward your goals",
    examples: [
      "Practicing until you master a skill",
      "Working through difficult problems",
      "Bouncing back from setbacks",
    ],
  },
  {
    name: "Empathetic",
    description: "You understand and care about how others feel",
    examples: [
      "Helping friends when they're upset",
      "Including others who feel left out",
      "Being a good listener",
    ],
  },
  {
    name: "Organized",
    description: "You like to keep things neat and plan ahead",
    examples: [
      "Keeping your backpack organized",
      "Planning out your assignments",
      "Following schedules and routines",
    ],
  },
  {
    name: "Curious",
    description: "You love to learn new things and ask questions",
    examples: [
      "Reading about topics that interest you",
      "Asking thoughtful questions",
      "Exploring new hobbies",
    ],
  },
  {
    name: "Good Communicator",
    description: "You're good at sharing your thoughts and listening to others",
    examples: [
      "Explaining ideas clearly",
      "Making friends easily",
      "Resolving conflicts peacefully",
    ],
  },
  {
    name: "Tech-Savvy",
    description:
      "You're comfortable with technology and learn digital tools quickly",
    examples: [
      "Helping others with computer problems",
      "Learning new apps easily",
      "Creating digital content",
    ],
  },
  {
    name: "Athletic",
    description: "You enjoy physical activities and may excel in sports",
    examples: [
      "Playing sports well",
      "Staying physically fit",
      "Coordinating team activities",
    ],
  },
  {
    name: "Artistic",
    description: "You express yourself well through various forms of art",
    examples: [
      "Drawing, painting, or sculpting",
      "Playing music or singing",
      "Dancing or performing",
    ],
  },
];

export function SuperPowerTool({ status, onComplete, onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedStrengths, setSelectedStrengths] = useState([]);

  const currentStrength = strengths[currentIndex];
  const isLastStrength = currentIndex === strengths.length - 1;

  const nextStrength = () => {
    if (!isLastStrength) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevStrength = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const toggleStrength = (strengthName) => {
    setSelectedStrengths((prev) =>
      prev.includes(strengthName)
        ? prev.filter((name) => name !== strengthName)
        : [...prev, strengthName]
    );
  };

  const isSelected = selectedStrengths.includes(currentStrength.name);

  const exportStrengthsAsPDF = () => {
    const chosen = selectedStrengths.length
      ? strengths.filter((s) => selectedStrengths.includes(s.name))
      : strengths; // fallback: export all

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 48;
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const usable = pageW - margin * 2;
    const lineH = 18;

    const wrap = (t) => doc.splitTextToSize(String(t || ""), usable);
    let y = margin;

    // Title
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.text("My Super Powers", margin, y);
    y += 26;

    doc.setFontSize(12);

    chosen.forEach((s, i) => {
      // Section header
      if (y + lineH > pageH - margin) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("Helvetica", "bold");
      doc.text(`${i + 1}. ${s.name}`, margin, y);
      y += lineH;

      // Description
      doc.setFont("Helvetica", "normal");
      const desc = wrap(s.description);
      desc.forEach((line) => {
        if (y + lineH > pageH - margin) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += lineH;
      });

      // Examples
      if (s.examples?.length) {
        y += 6;
        doc.setFont("Helvetica", "bold");
        if (y + lineH > pageH - margin) {
          doc.addPage();
          y = margin;
        }
        doc.text("This might look like:", margin, y);
        y += lineH;

        doc.setFont("Helvetica", "normal");
        s.examples.forEach((ex) => {
          const bullet = "• " + ex;
          const lines = wrap(bullet);
          lines.forEach((line) => {
            if (y + lineH > pageH - margin) {
              doc.addPage();
              y = margin;
            }
            doc.text(line, margin, y);
            y += lineH;
          });
        });
      }

      // divider
      y += 10;
      doc.setDrawColor(220);
      doc.line(margin, y, pageW - margin, y);
      y += 16;
    });

    const ts = new Date().toISOString().slice(0, 10);
    doc.save(`super-powers-${ts}.pdf`);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Package
        </Button>

        <div className="text-center space-y-2">
          <div className="flex flex-col items-center justify-center space-x-2 space-y-2">
            <img
              src="/strength.svg"
              alt="Strength"
              className="w-100 h-auto px-4"
            />
            <h1>Find My Super Powers</h1>
          </div>
          <p className="text-muted-foreground">
            Discover your unique strengths and what makes you amazing
          </p>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          {currentIndex + 1} of {strengths.length} strengths
        </div>

        <Card className="relative">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center space-x-2">
              <Star className="h-6 w-6" />
              <span>{currentStrength.name}</span>
            </CardTitle>
            <CardDescription className="text-base">
              {currentStrength.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="mb-2">This might look like:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                {currentStrength.examples.map((example, index) => (
                  <li key={index}>{example}</li>
                ))}
              </ul>
            </div>

            <div className="text-center">
              <Button
                onClick={() => toggleStrength(currentStrength.name)}
                variant={isSelected ? "default" : "outline"}
                size="lg"
                className="w-full"
              >
                <Star
                  className={`mr-2 h-4 w-4 ${isSelected ? "fill-current" : ""}`}
                />
                {isSelected
                  ? "This is one of my strengths!"
                  : "This sounds like me"}
              </Button>
            </div>

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={prevStrength}
                disabled={currentIndex === 0}
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              {isLastStrength ? (
                <Button disabled>
                  Export My Strengths ({selectedStrengths.length})
                </Button>
              ) : (
                <Button onClick={nextStrength}>
                  Next
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {selectedStrengths.length > 0 && (
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle>
                My Super Powers ({selectedStrengths.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {selectedStrengths.map((strength) => (
                  <div
                    key={strength}
                    className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm flex items-center space-x-1"
                  >
                    <Star className="h-3 w-3 fill-current" />
                    <span>{strength}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        <div className="mt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={exportStrengthsAsPDF}
            className="inline-flex items-center justify-center px-5 py-2.5
               rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition"
          >
            Export as PDF
          </button>

          <button
            onClick={onComplete}
            className="inline-flex items-center justify-center px-5 py-2.5
               rounded-lg bg-gray-500/70 text-white hover:bg-gray-700 transition
               disabled:opacity-50 disabled:pointer-events-none"
            disabled={status === "Finished"}
          >
            Task Completed!
          </button>
        </div>
      </div>
    </div>
  );
}
