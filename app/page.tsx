import Link from "next/link";
import { EmauxFusion } from "@/components/ui/emaux-fusion";
import { MosaiqueAlveoles } from "@/components/ui/mosaique-alveoles";
import { EnTete } from "@/components/timi/EnTete";
import { Fleche } from "@/components/timi/Fleche";
import { HerosAccueil } from "@/components/timi/HerosAccueil";
import { PiedDePage } from "@/components/timi/PiedDePage";
import { objetsVitrine } from "@/components/timi/vitrine.server";
import { lienWhatsApp } from "@/lib/commande";
import { MARQUE } from "@/lib/marque";

/** Objets de la niche, dans l'ordre du défilement automatique. */
const NICHE = ["fusee-tirelire", "support-telephone-guidon", "veilleuse-lune", "boitier-electronique-etanche"];
/** Aperçu de l'étagère : l'objet phare, puis les autres. */
const PHARE = "dragon-articule";
const ETAGERE = ["veilleuse-lune", "support-telephone-guidon", "fusee-tirelire", "boitier-electronique-etanche"];

/**
 * Accueil, direction « mâalem numérique » (.impeccable/surfaces/app-page-tsx.md) :
 * la niche d'atelier où l'objet s'imprime, les deux portes d'univers, l'étagère
 * en alvéoles, puis le sur-mesure.
 */
export default function Accueil() {
  const niche = objetsVitrine(NICHE);
  const [phare] = objetsVitrine([PHARE]);
  const etagere = objetsVitrine(ETAGERE);
  const idee = lienWhatsApp(`Bonjour ${MARQUE.nom}, j'ai une idée d'objet à vous décrire.`);
  const montreRendus = [phare, ...etagere, ...niche].some((o) => o?.rendu);

  return (
    <div className="vitrine enduit">
      <EnTete />
      <main>
        <HerosAccueil objets={niche} lienIdee={idee} />

        <section id="etagere" className="etagere-apercu glacure" aria-labelledby="titre-etagere">
          <div className="etagere-tete">
            <h2 id="titre-etagere">Sur l&apos;étagère, prêts à imprimer.</h2>
            <div className="etagere-intro">
              <p>Des objets à prix fixe, dans la couleur de filament de votre choix.</p>
              <ul className="etagere-liens">
                <li>
                  <Link href="/enfants/etagere/">
                    Étagère Enfants
                    <Fleche className="size-4" />
                  </Link>
                </li>
                <li>
                  <Link href="/auto-moto/etagere/">
                    Étagère Auto &amp; Moto
                    <Fleche className="size-4" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          {phare && <MosaiqueAlveoles phare={phare} objets={etagere} />}
          <p className="mention-apercu">
            {montreRendus ? "Aperçus 3D, rendus finaux à venir." : "Silhouettes provisoires, rendus à venir."}
          </p>
        </section>

        <section id="sur-mesure" className="sur-mesure" aria-labelledby="titre-sur-mesure">
          <EmauxFusion className="sur-mesure-emaux" />
          <div className="sur-mesure-texte">
            <h2 id="titre-sur-mesure">De votre dessin à l&apos;objet.</h2>
            <p className="sur-mesure-chapo">
              Un dessin d&apos;enfant, une photo de la pièce cassée, quelques cotes : c&apos;est assez pour commencer.
              Nous étudions votre idée et vous envoyons un devis avant toute fabrication.
            </p>
            <dl className="sur-mesure-apports">
              <div>
                <dt>Un dessin</dt>
                <dd>Le personnage de votre enfant, un prénom, une forme griffonnée.</dd>
              </div>
              <div>
                <dt>Des photos</dt>
                <dd>La pièce cassée ou introuvable, sous plusieurs angles.</dd>
              </div>
              <div>
                <dt>Des cotes</dt>
                <dd>Longueur, largeur, hauteur, diamètre de fixation, au millimètre si possible.</dd>
              </div>
            </dl>
            <div className="sur-mesure-actions">
              <a className="bouton-safran" href={idee} target="_blank" rel="noopener noreferrer">
                Décrivez votre idée
                <Fleche className="size-[18px]" />
                <span className="masque"> (ouvre WhatsApp dans un nouvel onglet)</span>
              </a>
              <Link className="lien-trait" href="/comment-ca-marche/">
                Comment ça marche
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PiedDePage />
    </div>
  );
}
