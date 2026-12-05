import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Mulish, Pinyon_Script, Poppins } from "next/font/google";
import "./globals.css";
import { company } from "@/lib/content";

const poppins = Poppins({ subsets: ["latin"], weight: ["200", "300", "400"], variable: "--font-poppins", display: "swap", preload: false });
const mulish = Mulish({ subsets: ["latin"], variable: "--font-mulish", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-cormorant", display: "swap" });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-pinyon", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-plex-mono", display: "swap", preload: false });

const title = "Dupro Consultants — Architecture, Interiors & Turnkey Fit-outs, Chennai";
const description =
  "Dupro Consultants crafts modern, sophisticated corporate spaces: turnkey interiors, architecture and master planning, interior design, M&E/HVAC engineering and project management. 900+ infrastructures implemented.";

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title,
  description,
  keywords: [
    "turnkey interiors Chennai",
    "corporate interior fit-out",
    "architecture firm Chennai",
    "interior design consultants",
    "HVAC M&E consultancy",
    "Dupro Consultants",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title,
    description,
    siteName: company.name,
    images: [{ url: "/images/slide-1.jpg", width: 1920, height: 1280, alt: "Circular glass meeting pod with a living green wall" }],
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description, images: ["/images/slide-1.jpg"] },
  icons: { apple: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/apple-touch-icon.png` },
};

export const viewport: Viewport = {
  themeColor: "#120f0d",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: company.legalName,
  url: company.url,
  email: company.email,
  telephone: company.phone,
  faxNumber: company.fax,
  slogan: company.tagline,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    addressLocality: company.address.city,
    addressRegion: company.address.region,
    postalCode: company.address.postalCode,
    addressCountry: company.address.country,
  },
  sameAs: company.social.map((s) => s.href),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${poppins.variable} ${mulish.variable} ${plexMono.variable} ${cormorant.variable} ${pinyon.variable}`}>
      <body className="antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
