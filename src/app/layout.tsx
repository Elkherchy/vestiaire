import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./experience.css";

const texte = localFont({
  src: [
    { path: "../../public/fonts/sharp-jazeera/SharpJazeera-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/sharp-jazeera/SharpJazeera-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/sharp-jazeera/SharpJazeera-Bold.woff2", weight: "600 800", style: "normal" },
  ],
  variable: "--font-texte",
  display: "swap",
});
// Police très lisible, téléchargée seulement si le visiteur la choisit.
const lisible = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lisible", display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Vestiaire — fiches produit Caméléon", template: "%s — Vestiaire" },
  description:
    "Des fiches produit qui changent de forme selon l’article : défi Decathlon Digital de la Nuit de l’Info 2026, relié aux spots d’Écume.",
};

export const viewport: Viewport = {
  themeColor: "#04060c",
  width: "device-width",
  initialScale: 1,
};

// Avant le premier rendu : réglages mémorisés (thème sombre par défaut, taille du texte, police…), sans flash.
const SCRIPT_PREFS = `!function(){try{var p=JSON.parse(localStorage.getItem("vestiaire:prefs")||"{}"),t=p.theme||"sombre",d="clair"===t?!1:"systeme"===t?matchMedia("(prefers-color-scheme: dark)").matches:!0,h=document.documentElement;h.classList.add(d?"dark":"light");h.dataset.theme=d?"dark":"light";h.style.colorScheme=d?"dark":"light";h.dataset.texte=p.texte||"100";h.dataset.police=p.police||"normale";h.dataset.espacement=p.espacement||"normal";h.dataset.mouvement=p.mouvement||"normal"}catch(e){document.documentElement.classList.add("dark")}}();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${texte.variable} ${lisible.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_PREFS }} />
      </head>
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
