export type Rubrique = "enfants" | "auto-moto" | "sur-mesure" | "comment";

/** Rubriques de la navigation principale. */
export const RUBRIQUES: readonly { id: Rubrique; href: string; libelle: string }[] = [
  { id: "enfants", href: "/enfants/", libelle: "Enfants" },
  { id: "auto-moto", href: "/auto-moto/", libelle: "Auto & Moto" },
  { id: "sur-mesure", href: "/#sur-mesure", libelle: "Sur-mesure" },
  { id: "comment", href: "/comment-ca-marche/", libelle: "Comment ça marche" },
];
