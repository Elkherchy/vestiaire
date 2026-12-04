/**
 * Épaisseur de combinaison selon la température de l'eau,
 * d'après le guide Decathlon « Comment choisir une combinaison de surf ».
 */
export function epaisseurConseillee(eauC: number): { epaisseur: string; type: string; accessoires: string } {
  if (eauC < 12) return { epaisseur: "5/4 mm ou 6/5/4 mm", type: "intégrale avec cagoule", accessoires: "chaussons, gants et cagoule" };
  if (eauC < 17) return { epaisseur: "4/3 mm ou 5/4 mm", type: "intégrale", accessoires: "chaussons conseillés" };
  if (eauC < 21) return { epaisseur: "3/2 mm à 4/3 mm", type: "intégrale", accessoires: "4/3 mm pour les plus frileux" };
  if (eauC <= 25) return { epaisseur: "2 mm", type: "shorty ou long John", accessoires: "pas d’accessoire" };
  return { epaisseur: "1 mm ou top en lycra", type: "combinaison fine ou top", accessoires: "protection UV" };
}
