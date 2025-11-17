"use client";

import { useEffect, useMemo, useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { EmailTemplate } from "@/components/patient/share-info/EmailTemplate";
import { PackageSelector } from "@/components/patient/share-info/PackageSelector";
import {
  type PackageType,
  generateAnkuraEmail,
  generateWhatsappMessage,
} from "@/components/patient/share-info/templates";
import { toast } from "sonner";
import { ArrowLeft, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShareInfoDrawerProps {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  taskTitle: string;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
}

const DEFAULT_SUBJECT = "Your Prenatal Care Package - Ankura Hospitals";
const DEFAULT_BOOKING_URL = "https://ankurahospitals.com/book";
const DEFAULT_PHONE = "+91 40 6666 6666";
const DEFAULT_EMAIL = "care@ankurahospitals.com";

export function ShareInfoDrawer({
  open,
  onClose,
  onBack,
  taskTitle,
  patientName,
  patientEmail,
  patientPhone,
}: ShareInfoDrawerProps) {
  const [selectedPackage, setSelectedPackage] = useState<PackageType>("all");
  const [channel, setChannel] = useState<"email" | "whatsapp">("email");
  const [name, setName] = useState(patientName || "");
  const [email, setEmail] = useState(patientEmail || "");
  const [phone, setPhone] = useState(patientPhone || "");
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [bookingUrl, setBookingUrl] = useState(DEFAULT_BOOKING_URL);
  const [contactPhone, setContactPhone] = useState(DEFAULT_PHONE);
  const [contactEmail, setContactEmail] = useState(DEFAULT_EMAIL);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(patientName || "");
    setEmail(patientEmail || "");
    setPhone(patientPhone || "");
    setSubject(DEFAULT_SUBJECT);
    setBookingUrl(DEFAULT_BOOKING_URL);
    setContactPhone(DEFAULT_PHONE);
    setContactEmail(DEFAULT_EMAIL);
    setNotes("");
    setChannel("email");
    setSelectedPackage("all");
  }, [open, patientEmail, patientName, patientPhone]);

  const emailHtml = useMemo(
    () =>
      generateAnkuraEmail({
        patientName: name || "Valued Patient",
        packageType: selectedPackage,
        bookingUrl,
        contactPhone,
        contactEmail,
      }),
    [name, selectedPackage, bookingUrl, contactPhone, contactEmail]
  );

  const whatsappText = useMemo(
    () =>
      generateWhatsappMessage({
        patientName: name || "there",
        packageType: selectedPackage,
        bookingUrl,
        contactPhone,
        contactEmail,
      }),
    [name, selectedPackage, bookingUrl, contactPhone, contactEmail]
  );

  const handleCopy = async (text: string, successMessage: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== "undefined") {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      } else {
        throw new Error("Clipboard unavailable");
      }
      toast.success(successMessage);
    } catch (error) {
      console.error("Failed to copy", error);
      toast.error("Unable to copy to clipboard. Please copy manually.");
    }
  };

  const openMailClient = () => {
    if (!email) return;
    const params = new URLSearchParams({
      subject,
      body: `Hi ${name || "there"},\n\nPlease find the prenatal care package details attached/embedded.\n\n${notes}`,
    });
    if (typeof window !== "undefined") {
      window.open(`mailto:${email}?${params.toString()}`, "_blank");
    }
  };

  const handleEmailShare = async () => {
    await handleCopy(
      emailHtml,
      "Email template copied. Paste it into your email composer."
    );
    if (email) {
      openMailClient();
    }
  };

  const handleWhatsappShare = async () => {
    await handleCopy(
      whatsappText,
      "WhatsApp message copied. Opening WhatsApp web..."
    );
    if (!phone) return;
    const numericPhone = phone.replace(/\D/g, "");
    if (!numericPhone) return;
    const waUrl = `https://wa.me/${numericPhone}?text=${encodeURIComponent(
      whatsappText
    )}`;
    if (typeof window !== "undefined") {
      window.open(waUrl, "_blank");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="flex w-full max-w-full flex-col overflow-hidden p-0 sm:max-w-xl lg:max-w-5xl"
        closeClassName="text-white hover:text-white"
        closeIconClassName="text-white"
      >
        <div className="flex flex-col gap-2 border-b border-pink-100 bg-[#13538a] px-4 py-4 text-white sm:px-6 sm:py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {(onBack || taskTitle) && (
                <button
                  type="button"
                  onClick={onBack || onClose}
                  className="rounded-full border border-white/30 p-1.5 text-white transition hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )}
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-white/70">
                  Share Info
                </p>
                <h2 className="text-lg font-semibold leading-tight">
                  {taskTitle || "Prenatal Package Details"}
                </h2>
              </div>
            </div>
            <Share2 className="h-5 w-5 text-white/80" />
          </div>
          <p className="text-xs text-white/70">
            Send curated Ankura package details via Email or WhatsApp in a few
            clicks.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[360px,minmax(0,1fr)]">
            <div className="space-y-6">
              <section className="rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm sm:p-5">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Patient Details
                    </p>
                    <p className="text-xs text-slate-500">
                      Prefill to personalize the message
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-slate-500">
                        Patient Name
                      </Label>
                      <Input
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="e.g. Mrs. Priya Sharma"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-500">
                        Email Address
                      </Label>
                      <Input
                        value={email}
                        type="email"
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="patient@email.com"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-500">
                        WhatsApp Number
                      </Label>
                      <Input
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="+91 98XXXXXX"
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm sm:p-5">
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label className="text-xs text-slate-500">
                        Booking URL
                      </Label>
                      <Input
                        value={bookingUrl}
                        onChange={(event) => setBookingUrl(event.target.value)}
                        placeholder="https://ankurahospitals.com/book"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-500">
                        Subject Line
                      </Label>
                      <Input
                        value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        placeholder={DEFAULT_SUBJECT}
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label className="text-xs text-slate-500">
                        Contact Phone
                      </Label>
                      <Input
                        value={contactPhone}
                        onChange={(event) => setContactPhone(event.target.value)}
                        placeholder={DEFAULT_PHONE}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-500">
                        Contact Email
                      </Label>
                      <Input
                        value={contactEmail}
                        onChange={(event) => setContactEmail(event.target.value)}
                        placeholder={DEFAULT_EMAIL}
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm sm:p-5">
                <PackageSelector
                  selectedPackage={selectedPackage}
                  onSelectPackage={setSelectedPackage}
                />
              </section>

              <section className="rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm sm:p-5">
                <Tabs
                  value={channel}
                  onValueChange={(value) =>
                    setChannel(value as "email" | "whatsapp")
                  }
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Share channel
                      </p>
                      <p className="text-xs text-slate-500">
                        Switch between Email and WhatsApp templates
                      </p>
                    </div>
                    <TabsList className="grid grid-cols-2">
                      <TabsTrigger value="email">Email</TabsTrigger>
                      <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
                    </TabsList>
                  </div>
                  <TabsContent value="email" className="space-y-3">
                    <Textarea
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Add a short note to personalize your email..."
                      className="min-h-[80px]"
                    />
                    <Button
                      className="w-full bg-[#13538a] text-white hover:bg-[#0f4470]"
                      onClick={handleEmailShare}
                    >
                      Copy &amp; Prepare Email
                    </Button>
                    <p className="text-xs text-slate-500">
                      We&apos;ll copy the HTML template to your clipboard and
                      open your default email client (if email is provided).
                    </p>
                  </TabsContent>
                  <TabsContent value="whatsapp" className="space-y-3">
                    <Textarea
                      value={whatsappText}
                      readOnly
                      className="min-h-[140px] font-mono text-xs"
                    />
                    <Button
                      variant="secondary"
                      className="w-full border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      onClick={handleWhatsappShare}
                    >
                      Share via WhatsApp
                    </Button>
                    <p className="text-xs text-slate-500">
                      We&apos;ll copy the message and open WhatsApp Web. The
                      message works nicely on mobile too.
                    </p>
                  </TabsContent>
                </Tabs>
              </section>
            </div>

            <div className="rounded-3xl border border-slate-100 bg-white/70 p-3 shadow-inner sm:p-5">
              <p className="mb-3 text-sm font-semibold text-slate-900">
                Live Template Preview
              </p>
              <div className="max-h-[75vh] overflow-y-auto rounded-2xl border border-pink-100 bg-gradient-to-b from-white via-pink-50/40 to-white p-3">
                <EmailTemplate
                  packageType={selectedPackage}
                  patientName={name || "Valued Patient"}
                  bookingUrl={bookingUrl}
                  contactPhone={contactPhone}
                  contactEmail={contactEmail}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t bg-white/90 px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Need another format? Copy the HTML and paste it into any channel.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                variant="outline"
                onClick={onClose}
                className="border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Close
              </Button>
              <Button
                className={cn(
                  "bg-[#13538a] text-white hover:bg-[#0f4470]",
                  channel === "whatsapp" && "bg-emerald-600 hover:bg-emerald-700"
                )}
                onClick={
                  channel === "email" ? handleEmailShare : handleWhatsappShare
                }
              >
                {channel === "email" ? "Share Email" : "Share WhatsApp"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
