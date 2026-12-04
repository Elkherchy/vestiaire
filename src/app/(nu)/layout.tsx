import type { CSSProperties } from "react";

/** Pages sans en-tête ni pied : affichées dans les aperçus « téléphone » de la page Comparer. */
export default function LayoutNu({ children }: LayoutProps<"/">) {
  return (
    <main id="contenu" style={{ "--entete": "0px" } as CSSProperties}>
      {children}
    </main>
  );
}
