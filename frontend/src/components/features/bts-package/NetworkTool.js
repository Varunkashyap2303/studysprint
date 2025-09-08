import { Button } from "@ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@ui/card";
import { Input } from "@ui/input";
import { Label } from "@ui/label";
import { ArrowLeft, Users, Plus, Phone, Mail, X, Download, CheckCircle, Shield } from "lucide-react";
import { useState } from "react";
import { jsPDF } from "jspdf";

export function NetworkTool({ status, onComplete, onBack }) {
  const [contacts, setContacts] = useState([
    {
      id: "1",
      name: "Ms. Johnson",
      role: "Math Teacher",
      phone: "(555) 123-4567",
      email: "mjohnson@school.edu",
      notes: "Available for extra help Tuesdays after school",
    },
  ]);

  const addContact = () => {
    const newContact = {
      id: Date.now().toString(),
      name: "",
      role: "",
      phone: "",
      email: "",
      notes: "",
    };
    setContacts([...contacts, newContact]);
  };

  const updateContact = (id, field, value) => {
    setContacts(
      contacts.map((contact) =>
        contact.id === id ? { ...contact, [field]: value } : contact
      )
    );
  };

  const deleteContact = (id) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const exportContactsAsPDF = () => {
    if (!contacts.length) {
      alert("No contacts to export yet.");
      return;
    }

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 48;
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const usableW = pageW - margin * 2;
    const lineH = 20;

    let y = margin;

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.text("My Support Network", margin, y);
    y += 30;

    contacts.forEach((c, i) => {
      const lines = [
        `Name: ${c.name || "—"}`,
        `Role: ${c.role || "—"}`,
        `Phone: ${c.phone || "—"}`,
        `Email: ${c.email || "—"}`,
        `Notes: ${c.notes || "—"}`,
      ];

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(12);

      lines.forEach((line) => {
        if (y + lineH > pageH - margin) {
          doc.addPage();
          y = margin;
        }
        const wrapped = doc.splitTextToSize(line, usableW);
        doc.text(wrapped, margin, y);
        y += lineH;
      });

      y += 10; // extra spacing between contacts
      if (i < contacts.length - 1) {
        doc.setDrawColor(200);
        doc.line(margin, y, pageW - margin, y);
        y += 20;
      }
    });

    const ts = new Date().toISOString().slice(0, 10);
    doc.save(`support-network-${ts}.pdf`);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Package
        </Button>

        <div className="text-center space-y-2">
          <div className="flex flex-col items-center justify-center space-x-2">
            <img
              src="/supportNetwork.svg"
              alt="Support Network"
              className="w-100 h-auto px-4"
            />
            <h1>My Support Network</h1>
          </div>
          <p className="text-muted-foreground">
            Keep track of the people who can help and support you
          </p>
        </div>

        <div className="flex justify-between items-center">
          <h2>My Contacts</h2>
          <Button onClick={addContact}>
            <Plus className="mr-2 h-4 w-4" />
            Add Contact
          </Button>
        </div>

        <div className="grid gap-6">
          {contacts.map((contact) => (
            <Card key={contact.id} className="relative p-6 pr-10">
              <CardHeader>
                {/* X button in the corner */}
                <button
                  onClick={() => deleteContact(contact.id)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500 pt-4 pr-4"
                  aria-label="Delete contact"
                >
                  <X className="h-5 w-5 " />
                </button>

                <CardTitle className="flex items-center space-x-2">
                  <Input
                    value={contact.name}
                    onChange={(e) =>
                      updateContact(contact.id, "name", e.target.value)
                    }
                    placeholder="Contact Name"
                    className="text-lg font-medium"
                  />
                </CardTitle>
                <CardDescription>
                  <Input
                    value={contact.role}
                    onChange={(e) =>
                      updateContact(contact.id, "role", e.target.value)
                    }
                    placeholder="Role (e.g., Teacher, Counselor, Friend)"
                  />
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor={`phone-${contact.id}`}
                    className="flex items-center space-x-2"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Phone</span>
                  </Label>
                  <Input
                    id={`phone-${contact.id}`}
                    value={contact.phone}
                    onChange={(e) =>
                      updateContact(contact.id, "phone", e.target.value)
                    }
                    placeholder="Phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor={`email-${contact.id}`}
                    className="flex items-center space-x-2"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </Label>
                  <Input
                    id={`email-${contact.id}`}
                    value={contact.email}
                    onChange={(e) =>
                      updateContact(contact.id, "email", e.target.value)
                    }
                    placeholder="Email address"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor={`notes-${contact.id}`}>Notes</Label>
                  <Input
                    id={`notes-${contact.id}`}
                    value={contact.notes}
                    onChange={(e) =>
                      updateContact(contact.id, "notes", e.target.value)
                    }
                    placeholder="How can they help? When are they available?"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={exportContactsAsPDF}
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
  );
}
