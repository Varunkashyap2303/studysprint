import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Textarea } from "./ui/textarea";
import { ArrowLeft, FileEdit } from "lucide-react";

export function SelfAdvocacyTool({ status, onComplete, onBack }) {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Package
        </Button>

        <div className="text-center space-y-2">
          <div className="flex flex-col items-center justify-center space-x-2 space-y-4">
            <img
              src="/selfAdvocacy.svg"
              alt="Self Advocacy"
              className="w-100 h-auto px-4"
            />
            <h1>Self-Advocacy Letter Templates</h1>
          </div>
          <p className="text-muted-foreground">
            Create personalized letters to communicate your needs and strengths
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Teacher Introduction Letter</CardTitle>
              <CardDescription>
                Introduce yourself to your teachers and share what helps you
                learn best
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={`Dear [Teacher's Name],

My name is _______ and I'm excited to be in your class this year. I wanted to share some information about myself that might help you understand how I learn best...

Some things that help me succeed:
- 
- 
- 

Some challenges I may face:
- 
- 

I'm looking forward to a great year in your class!

Best regards,
_______`}
                className="min-h-[300px]"
              />
              <Button className="w-full">Save Letter</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Accommodation Request Letter</CardTitle>
              <CardDescription>
                Request specific accommodations to support your learning
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={`Dear [Administrator/Teacher Name],

I am writing to request accommodations that will help me succeed academically. Based on my learning needs, I would benefit from the following supports:

Requested Accommodations:
- 
- 
- 

These accommodations will help me by:
- 
- 

Thank you for considering my request. I'm happy to discuss this further.

Sincerely,
_______`}
                className="min-h-[300px]"
              />
              <Button className="w-full">Save Letter</Button>
            </CardContent>
          </Card>
          <button
            onClick={onComplete}
            className="px-4 py-2 bg-orange-500 text-white rounded disabled:opacity-50"
            disabled={status === "Finished"}
          >
            Task Completed!
          </button>
        </div>
      </div>
    </div>
  );
}
