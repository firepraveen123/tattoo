import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "IMPRESSIVE TATTOO STUDIOZ — CRM & WhatsApp",
  description:
    "Studio CRM, Customer Management, WhatsApp Campaigns, Offer Management, and Analytics for Impressive Tattoo Studioz.",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  openGraph: {
    title: "IMPRESSIVE TATTOO STUDIOZ — CRM & WhatsApp",
    description:
      "Studio CRM, Customer Management, WhatsApp Campaigns, Offer Management, and Analytics for Impressive Tattoo Studioz.",
    images: ["/logo.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "IMPRESSIVE TATTOO STUDIOZ — CRM & WhatsApp",
    description:
      "Studio CRM, Customer Management, WhatsApp Campaigns, Offer Management, and Analytics for Impressive Tattoo Studioz.",
    images: ["/logo.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface-container text-on-surface font-body antialiased min-h-full">
        {children}
        <Toaster
          position="top-right"
          closeButton
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                "w-[360px] max-w-[calc(100vw-2rem)] flex items-start gap-3 p-4 rounded-2xl bg-[#111520]/95 backdrop-blur-xl text-white border border-[#FAD996]/30 border-l-4 border-l-[#FAD996] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.55)] font-body",
              title: "font-headline text-sm font-bold text-[#FDE6B1] leading-snug",
              description: "text-xs text-slate-300 mt-0.5 leading-relaxed",
              icon: "text-[#FAD996] mt-0.5 shrink-0",
              closeButton:
                "!static !ml-auto !order-last !transform-none !w-6 !h-6 !rounded-lg !bg-white/10 hover:!bg-[#FAD996] !text-white hover:!text-[#111520] !border !border-white/15 flex items-center justify-center shrink-0 transition-colors",
            },
          }}
        />
      </body>
    </html>
  );
}
