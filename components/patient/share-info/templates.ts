"use client";

export type PackageType = "baby-bud" | "baby-sprout" | "baby-bloom" | "all";

interface PackageConfig {
  name: string;
  price: string;
  color: string;
  accentColor: string;
  borderColor: string;
  buttonColor: string;
  services: string[];
}

export interface EmailConfig {
  patientName: string;
  packageType: PackageType;
  bookingUrl?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export const PACKAGE_CONFIG: Record<Exclude<PackageType, "all">, PackageConfig> = {
  "baby-bud": {
    name: "Baby Bud",
    price: "25,000",
    color: "#FFF7ED",
    accentColor: "#B45309",
    borderColor: "#FED7AA",
    buttonColor: "#F59E0B",
    services: [
      "NT Scan",
      "TIFFA Scan",
      "Growth Scan",
      "First Gynec Consultation",
      "10% discount on antenatal blood test (Routine)",
    ],
  },
  "baby-sprout": {
    name: "Baby Sprout",
    price: "20,000",
    color: "#EFF6FF",
    accentColor: "#1E40AF",
    borderColor: "#BFDBFE",
    buttonColor: "#3B82F6",
    services: [
      "TIFFA Scan",
      "Growth Scan-2",
      "One Gynec Consultation",
      "10% discount on antenatal blood test (Routine)",
    ],
  },
  "baby-bloom": {
    name: "Baby Bloom",
    price: "15,000",
    color: "#FCE7F3",
    accentColor: "#BE185D",
    borderColor: "#FBCFE8",
    buttonColor: "#EC4899",
    services: [
      "Growth Scan-2",
      "One Gynec Consultation",
      "10% discount on antenatal blood test (Routine)",
    ],
  },
};

const ICONS = {
  baby: `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/></svg>`,
  sparkles: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>`,
  heart: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  phone: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mail: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  mapPin: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
};

const PACKAGE_ORDER: Exclude<PackageType, "all">[] = ["baby-bud", "baby-sprout", "baby-bloom"];

function generateSinglePackageHTML(pkg: PackageConfig, bookingUrl: string): string {
  return `
    <div style="margin-bottom: 24px;">
      <div style="background-color: ${pkg.color}; padding: 24px; border-radius: 16px; border: 2px solid ${pkg.borderColor};">
        <div style="text-align: center; margin-bottom: 16px;">
          <h3 style="margin: 0 0 8px 0; font-size: 28px; font-style: italic; color: ${pkg.accentColor}; font-weight: bold;">
            ${pkg.name}
          </h3>
          <div style="display: flex; align-items: center; justify-content: center; gap: 8px;">
            <span style="font-size: 24px; font-weight: bold; color: #111827;">₹${pkg.price}</span>
          </div>
        </div>

        <div style="margin-bottom: 16px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
            ${ICONS.heart}
            <h4 style="margin: 0; color: #374151; font-size: 16px; font-weight: 600;">Complimentary Services:</h4>
          </div>
          <ul style="margin: 0; padding: 0 0 0 20px; color: #1F2937; list-style-type: disc;">
            ${pkg.services
              .map(
                (service) =>
                  `<li style="margin-bottom: 6px; font-size: 14px; line-height: 1.5;">${service}</li>`
              )
              .join("")}
          </ul>
        </div>

        <div style="text-align: center;">
          <a href="${bookingUrl}" style="display: inline-block; background-color: ${pkg.buttonColor}; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
            Select ${pkg.name}
          </a>
        </div>
      </div>
    </div>
  `;
}

function generateAllPackagesHTML(bookingUrl: string): string {
  return `
    <div style="padding: 32px 24px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h2 style="margin: 0 0 8px 0; font-size: 28px; color: #1F2937; font-weight: bold;">
          Choose Your Perfect Care Package
        </h2>
        <p style="margin: 0; color: #6B7280; font-size: 15px;">
          Select the package that best suits your needs
        </p>
      </div>

      ${PACKAGE_ORDER.map((key) => generateSinglePackageHTML(PACKAGE_CONFIG[key], bookingUrl)).join("")}

      <div style="background-color: #F0FDFA; padding: 20px; border-radius: 8px; border-left: 4px solid #14B8A6; margin-top: 32px;">
        <p style="margin: 0; color: #115E59; font-size: 14px; line-height: 1.6;">
          <strong>Why Choose Ankura?</strong> Our experienced team of gynecologists and state-of-the-art facilities ensure you receive the best care throughout your pregnancy journey. Each package is carefully designed to provide comprehensive prenatal care at different stages of your pregnancy.
        </p>
      </div>
    </div>
  `;
}

function generateSpecificPackageHTML(packageType: Exclude<PackageType, "all">, bookingUrl: string): string {
  const pkg = PACKAGE_CONFIG[packageType];

  return `
    <div style="padding: 32px 24px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <div style="display: inline-block; padding: 4px 16px; background-color: #FEF3C7; border-radius: 20px; margin-bottom: 12px;">
          <span style="color: #92400E; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
            Recommended for You
          </span>
        </div>
        <h2 style="margin: 0 0 8px 0; font-size: 36px; font-style: italic; color: ${pkg.accentColor}; font-weight: bold;">
          ${pkg.name}
        </h2>
        <div style="display: flex; align-items: center; justify-content: center; gap: 8px;">
          <span style="font-size: 14px; color: #6B7280;">Package Price:</span>
          <span style="font-size: 28px; font-weight: bold; color: #111827;">₹${pkg.price}</span>
        </div>
      </div>

      <div style="background-color: ${pkg.color}; padding: 24px; border-radius: 16px; border: 2px solid ${pkg.borderColor}; margin-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
          ${ICONS.heart}
          <h3 style="margin: 0; color: #374151; font-size: 18px; font-weight: 600;">Complimentary Services Included:</h3>
        </div>
        <ul style="margin: 0; padding: 0 0 0 20px; color: #1F2937; list-style-type: disc;">
          ${pkg.services
            .map((service) => `<li style="margin-bottom: 8px; font-size: 15px; line-height: 1.5;">${service}</li>`)
            .join("")}
        </ul>
      </div>

      <div style="text-align: center; margin-bottom: 24px;">
        <a href="${bookingUrl}" style="display: inline-block; background-color: #EC4899; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          Book Your Package Now
        </a>
      </div>

      <div style="background-color: #F0FDFA; padding: 16px; border-radius: 8px; border-left: 4px solid #14B8A6;">
        <p style="margin: 0; color: #115E59; font-size: 14px; line-height: 1.6;">
          <strong>Why Choose Ankura?</strong> Our experienced team of gynecologists and state-of-the-art facilities ensure you receive the best care throughout your pregnancy journey.
        </p>
      </div>
    </div>
  `;
}

export function generateAnkuraEmail(config: EmailConfig): string {
  const {
    patientName,
    packageType,
    bookingUrl = "https://ankurahospitals.com/book",
    contactPhone = "+91 40 6666 6666",
    contactEmail = "care@ankurahospitals.com",
  } = config;

  const contentHTML =
    packageType === "all"
      ? generateAllPackagesHTML(bookingUrl)
      : generateSpecificPackageHTML(packageType, bookingUrl);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Prenatal Care Package - Ankura Hospitals</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: Arial, sans-serif;">
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background-color: #FFF1F2; padding: 32px 24px; text-align: center; border-bottom: 4px solid #FDA4AF;">
      <div style="display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 16px;">
        ${ICONS.baby}
        <h1 style="margin: 0; color: #BE185D; font-size: 32px; font-weight: bold;">Ankura Hospitals</h1>
      </div>
      <p style="margin: 0; color: #9F1239; font-size: 14px;">Women & Children's Hospital</p>
    </div>

    <div style="padding: 32px 24px; background-color: #FFFBEB;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
        ${ICONS.sparkles}
        <h2 style="margin: 0; color: #92400E; font-size: 24px; font-weight: bold;">Dear ${patientName},</h2>
      </div>
      <p style="margin: 0; color: #78350F; font-size: 16px; line-height: 1.6;">
        Congratulations on your pregnancy journey! We're delighted to offer you our exclusive prenatal care packages designed with you and your baby's wellbeing in mind.
      </p>
    </div>

    ${contentHTML}

    <div style="background-color: #F9FAFB; padding: 24px; border-top: 2px solid #E5E7EB;">
      <h3 style="margin: 0 0 16px 0; color: #374151; font-size: 18px; text-align: center; font-weight: bold;">Get in Touch</h3>
      <div style="display: grid; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 12px; justify-content: center;">
          ${ICONS.phone}
          <span style="color: #6B7280; font-size: 14px;">${contactPhone}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; justify-content: center;">
          ${ICONS.mail}
          <span style="color: #6B7280; font-size: 14px;">${contactEmail}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px; justify-content: center;">
          ${ICONS.mapPin}
          <span style="color: #6B7280; font-size: 14px; text-align: center;">Multiple locations across India</span>
        </div>
      </div>
    </div>

    <div style="background-color: #FFF1F2; padding: 20px 24px; text-align: center;">
      <p style="margin: 0 0 8px 0; color: #9F1239; font-size: 13px;">
        © 2025 Ankura Hospitals. All rights reserved.
      </p>
      <p style="margin: 0; color: #BE185D; font-size: 12px;">
        This is an automated email. Please do not reply directly to this message.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

export function generateWhatsappMessage(config: EmailConfig): string {
  const {
    patientName,
    packageType,
    bookingUrl = "https://ankurahospitals.com/book",
    contactPhone = "+91 40 6666 6666",
    contactEmail = "care@ankurahospitals.com",
  } = config;

  const intro = `Hi ${patientName},\n\nWe're excited to share Ankura Hospital's prenatal care package details with you.`;

  const packagesText =
    packageType === "all"
      ? PACKAGE_ORDER.map((key) => {
          const pkg = PACKAGE_CONFIG[key];
          const services = pkg.services.map((service) => `• ${service}`).join("\n");
          return `${pkg.name} (₹${pkg.price})\n${services}`;
        }).join("\n\n")
      : (() => {
          const pkg = PACKAGE_CONFIG[packageType];
          const services = pkg.services.map((service) => `• ${service}`).join("\n");
          return `${pkg.name} (₹${pkg.price})\n${services}`;
        })();

  const outro = `\nBook now: ${bookingUrl}\nCall: ${contactPhone}\nEmail: ${contactEmail}`;

  return `${intro}\n\n${packagesText}${outro}`;
}

