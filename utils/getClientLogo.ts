// utils/getClientLogo.ts
export const getClientLogo = () => {
  const client = process.env.NEXT_PUBLIC_CLIENT?.toLowerCase();

  const logos: Record<string, string> = {
    care: "/images/cares-logo.png",
    arcus: "/images/arcus-logo.png",
    kalam: "/images/kalam-logo.png",
    velan: "/images/velan-logo.jpg",
    ankura: "/images/ankura-logo2.png",
    sant_parmanand: "/images/sant_parmanand_logo.png",
    demo: "/images/docstribe-logo.png",
    kalinga: "/images/kalinga_logo.png",
    batra: "/images/batra-logo.png",
    utkal: "/images/utkal_logo.png",
  };

  return logos[client ?? ""] || "images/docstribe-logo.png";
};
