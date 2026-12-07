import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Galeri Virtual 3D",
  description:
    "Ruang diorama virtual 3D interaktif menampilkan koleksi model 3D dan proyek kreatif.",
  openGraph: {
    title: "Galeri Virtual 3D",
    description:
      "Ruang diorama virtual 3D interaktif menampilkan koleksi model 3D dan proyek kreatif.",
    type: "website",
    locale: "id_ID",
    siteName: "Galeri Virtual 3D",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-hidden bg-slate-100 text-slate-900">
        {children}
      </body>
    </html>
  );
}
