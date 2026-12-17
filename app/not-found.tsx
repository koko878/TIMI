import Link from "next/link";
import { EnTete } from "@/components/timi/EnTete";
import { Fleche } from "@/components/timi/Fleche";
import { PiedDePage } from "@/components/timi/PiedDePage";
import { objetsVitrine } from "@/components/timi/vitrine.server";

/**
 * 404 : la niche, et dedans la fusée dont l'impression s'est arrêtée à mi-hauteur :
 * le haut de l'objet n'est qu'un fantôme, la buse safran attend au front de la couche.
 */
export default function PageIntrouvable() {
  const [fusee] = objetsVitrine(["fusee-tirelire"]);

  return (
    <div className="vitrine enduit">
      <EnTete />
      <main className="introuvable">
        <div className="introuvable-texte">
          <h1>Cette page n&apos;a pas été imprimée.</h1>
          <p>Le lien est peut-être ancien, ou l&apos;objet a quitté l&apos;étagère. Erreur 404.</p>
          <Link className="bouton-safran" href="/">
            Retour à l&apos;accueil
            <Fleche className="size-[18px]" />
          </Link>
        </div>
        {fusee && (
          <div className="introuvable-champ" aria-hidden="true">
            <div className="niche-champ glacure" data-humeur="zellige">
              <div className="alfiz" data-humeur="zellige">
                <div className="arche">
                  <div className="arche-fond" />
                  <div className="niche-scene">
                    <div className="niche-objet">
                      {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
                      <img src={fusee.image} alt="" width={800} height={800} className="niche-image niche-fantome" />
                      {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
                      <img src={fusee.image} alt="" width={800} height={800} className="niche-image" />
                      <span className="niche-buse" />
                    </div>
                  </div>
                  <div className="seuil" />
                </div>
              </div>
              <div className="cartel">
                <p className="cartel-ligne">
                  <span className="cartel-nom">Impression interrompue</span>
                  <span className="cartel-prix">Erreur 404</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
      <PiedDePage />
    </div>
  );
}
