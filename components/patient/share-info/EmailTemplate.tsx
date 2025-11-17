"use client";

import { Baby, Sparkles, Heart, Phone, Mail, MapPin } from "lucide-react";
import type { PackageType } from "./templates";
import { PACKAGE_CONFIG } from "./templates";
import { cn } from "@/lib/utils";

interface EmailTemplateProps {
  packageType: PackageType;
  patientName: string;
  bookingUrl?: string;
  contactPhone?: string;
  contactEmail?: string;
}

const DEFAULT_BOOKING_URL = "https://ankurahospitals.com/book";
const DEFAULT_PHONE = "+91 40 6666 6666";
const DEFAULT_EMAIL = "care@ankurahospitals.com";

export function EmailTemplate({
  packageType,
  patientName,
  bookingUrl = DEFAULT_BOOKING_URL,
  contactPhone = DEFAULT_PHONE,
  contactEmail = DEFAULT_EMAIL,
}: EmailTemplateProps) {
  const packageEntries = (
    Object.entries(PACKAGE_CONFIG) as [keyof typeof PACKAGE_CONFIG, (typeof PACKAGE_CONFIG)[keyof typeof PACKAGE_CONFIG]][]
  ).filter(([key]) => packageType === "all" || key === packageType);

  return (
    <div className="rounded-3xl border border-pink-100 bg-white shadow-inner shadow-pink-100/60">
      <div className="space-y-6 rounded-3xl bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50 p-4 sm:p-6">
        <header className="rounded-2xl border border-rose-100 bg-white/60 p-4 text-center shadow-sm">
          <div className="mb-3 flex items-center justify-center gap-3 text-pink-600">
            <Baby className="h-8 w-8" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-pink-400">
                Ankura Hospitals
              </p>
              <h2 className="text-lg font-semibold sm:text-xl">
                Women &amp; Children&apos;s Care
              </h2>
            </div>
          </div>
          <p className="text-sm text-slate-600">
            Dear <span className="font-semibold text-slate-900">{patientName || "Patient"}</span>,
            explore personalized prenatal care packages curated for you.
          </p>
        </header>

        <section className="rounded-2xl border border-amber-100 bg-white/70 p-3 text-center shadow-sm sm:p-4">
          <div className="mb-2 flex items-center justify-center gap-2 text-amber-500">
            <Sparkles className="h-4 w-4" />
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">
              Exclusive Offers
            </p>
          </div>
          <p className="text-sm text-slate-600">
            Select the package that matches your journey. Each option blends
            advanced diagnostics with thoughtful care.
          </p>
        </section>

        <div className="space-y-4">
          {packageEntries.map(([key, pkg]) => (
            <article
              key={key}
              className="rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              style={{ borderColor: pkg.borderColor, backgroundColor: `${pkg.color}CC` }}
            >
              <div className="space-y-3 p-4 sm:p-5">
                <div className="flex flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                  <div>
                    <p
                      className="text-sm font-semibold uppercase tracking-wide"
                      style={{ color: pkg.accentColor }}
                    >
                      {pkg.name}
                    </p>
                    <p className="text-xs text-slate-500">Prenatal Care Bundle</p>
                  </div>
                  <p className="text-lg font-bold text-slate-900 sm:text-2xl">
                    ₹{pkg.price}
                  </p>
                </div>
                <div className="rounded-xl border border-white/50 bg-white/60 p-3 shadow-inner">
                  <div className="mb-2 flex items-center gap-2 text-pink-500">
                    <Heart className="h-4 w-4" />
                    <p className="text-xs font-semibold uppercase text-pink-600">
                      Complimentary Services
                    </p>
                  </div>
                  <ul className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                    {pkg.services.map((service) => (
                      <li key={service} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-pink-400" />
                        <span>{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={bookingUrl}
                  className={cn(
                    "inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-pink-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                    "transition hover:brightness-110"
                  )}
                  style={{ backgroundColor: pkg.buttonColor }}
                >
                  Book {pkg.name}
                </a>
              </div>
            </article>
          ))}
        </div>

        <footer className="rounded-2xl border border-rose-100 bg-white/80 p-4 text-center text-sm text-slate-600 shadow-sm">
          <p className="mb-3 font-semibold text-slate-900">Need Assistance?</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-2">
              <Phone className="h-4 w-4 text-pink-500" />
              <span>{contactPhone || DEFAULT_PHONE}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Mail className="h-4 w-4 text-pink-500" />
              <span className="truncate">{contactEmail || DEFAULT_EMAIL}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <MapPin className="h-4 w-4 text-pink-500" />
              <span>Multiple locations</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
