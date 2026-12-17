"""Prépare les photos d'un produit pour la vitrine TIMI.

Usage :
    python atelier/photos/preparer.py <slug> <photo> [<photo> ...] [--fond #EAE3D6]

Pour chaque photo, dans l'ordre :
  1. détourage de l'objet (BiRefNet via rembg, tourne en local) ;
  2. recadrage serré sur l'objet, puis mise à l'échelle pour qu'il occupe
     toujours la même place dans un cadre carré ;
  3. ombre tirée de la silhouette de l'objet : contact serré au pied, ombre
     portée large et légère (plus dense sur les photos détourées, posées sur
     les émaux, que sur les photos à fond chaux) ;
  4. léger réglage de l'exposition et du contraste, sans toucher aux teintes
     (CLAUDE.md, règle 2 : la couleur du filament reste fidèle) ;
  5. export dans public/products/<slug>/ :
       photo-<n>.webp       1600 px, objet détouré avec son ombre, fond transparent
       photo-<n>-fond.webp  1600 px, même image posée sur le fond neutre
       photo-<n>-600.webp   600 px, version fond neutre pour les vignettes
       photo-<n>-800.webp   800 px, objet détouré, fond transparent (alvéoles,
                            niches et panier sur les champs d'émail, mobile)

Les métadonnées des photos d'origine (EXIF, GPS) ne sont jamais recopiées.
Les originaux ne sont pas versionnés : ils restent là où vous les avez mis.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps

RACINE = Path(__file__).resolve().parents[2]
TAILLE = 1600  # côté du cadre carré, en px
OCCUPATION = 0.74  # part du cadre occupée par le plus grand côté de l'objet
BAS = 0.86  # position du pied de l'objet (fraction de la hauteur)
FOND_DEFAUT = "#EAE3D6"  # chaux (DESIGN.md)
TEINTE_OMBRE = (10, 8, 6)  # brun très sombre, jamais un noir neutre (DESIGN.md)
DENSITE_DETOUREE = 190  # ombre des photos transparentes, posées sur les émaux
DENSITE_FOND = 120  # ombre des photos sur fond chaux


def detourer(image: Image.Image, session) -> Image.Image:
    from rembg import remove

    rgba = remove(image, session=session, post_process_mask=True)
    return rgba.convert("RGBA")


def harmoniser(rgba: Image.Image) -> Image.Image:
    """Exposition et contraste seulement, calculés sur les pixels de l'objet."""
    rgb = rgba.convert("RGB")
    alpha = rgba.getchannel("A")
    masque = alpha.point(lambda a: 255 if a > 200 else 0)
    luminance = rgb.convert("L")
    histo = luminance.histogram(mask=masque)
    total = sum(histo)
    if total == 0:
        return rgba
    moyenne = sum(i * n for i, n in enumerate(histo)) / total
    # Ramène la luminance moyenne de l'objet vers une valeur cible, sans excès.
    cible = 128
    facteur = max(0.85, min(1.25, cible / max(moyenne, 1)))
    rgb = ImageEnhance.Brightness(rgb).enhance(facteur)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def cadrer(rgba: Image.Image) -> Image.Image:
    """Objet recadré, mis à l'échelle et posé dans un cadre carré transparent, sans ombre."""
    boite = rgba.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    if not boite:
        raise ValueError("aucun objet détecté sur la photo")
    objet = rgba.crop(boite)
    cote = max(objet.width, objet.height)
    echelle = (TAILLE * OCCUPATION) / cote
    objet = objet.resize(
        (max(1, round(objet.width * echelle)), max(1, round(objet.height * echelle))),
        Image.LANCZOS,
    )
    cadre = Image.new("RGBA", (TAILLE, TAILLE), (0, 0, 0, 0))
    x = (TAILLE - objet.width) // 2
    y = round(TAILLE * BAS) - objet.height
    y = max(round(TAILLE * 0.06), y)
    cadre.alpha_composite(objet, (x, y))
    return cadre


def _ecraser(masque: Image.Image, facteur: float, pied: int, flou: float) -> Image.Image:
    """Le masque écrasé verticalement (facteur), centré sur la ligne du pied, puis flouté."""
    hauteur = max(1, round(masque.height * facteur))
    plat = masque.resize((masque.width, hauteur), Image.LANCZOS)
    calque = Image.new("L", (TAILLE, TAILLE), 0)
    calque.paste(plat, (0, pied - hauteur // 2))
    return calque.filter(ImageFilter.GaussianBlur(radius=flou))


def ombre(cadre: Image.Image) -> Image.Image:
    """
    Ombre tirée de la silhouette réelle de l'objet (son masque alpha), jamais d'une ellipse :
      - contact : les ~6 % les plus bas de l'objet, écrasés ×0,15, flou léger ;
      - portée : toute la silhouette écrasée ×0,06, flou large, faible densité.
    Renvoie un masque L (0 à 255) à teinter et doser selon le fond.
    """
    alpha = cadre.getchannel("A").point(lambda a: 255 if a > 16 else 0)
    boite = alpha.getbbox()
    if not boite:
        return Image.new("L", cadre.size, 0)
    haut, bas = boite[1], boite[3]
    pied = bas - 1
    h = bas - haut
    bande = max(2, round(h * 0.06))
    contact_src = Image.new("L", (TAILLE, bande), 0)
    contact_src.paste(alpha.crop((0, bas - bande, TAILLE, bas)), (0, 0))
    contact = _ecraser(contact_src, 0.15, pied, flou=TAILLE * 0.004)
    portee_src = alpha.crop((0, haut, TAILLE, bas))
    portee = _ecraser(portee_src, 0.06, pied + round(h * 0.01), flou=TAILLE * 0.022)
    # Contact plein, portée à 40 % ; la somme est bornée à 255.
    return ImageChops.add(contact, portee.point(lambda v: round(v * 0.4)))


def poser(cadre: Image.Image, masque_ombre: Image.Image, densite: int) -> Image.Image:
    """L'objet posé sur son ombre ; densite = alpha maximal de l'ombre (0 à 255)."""
    calque = Image.new("RGBA", cadre.size, (*TEINTE_OMBRE, 0))
    calque.putalpha(masque_ombre.point(lambda v: round(v * densite / 255)))
    return Image.alpha_composite(calque, cadre)


def sur_fond(rgba: Image.Image, fond: str) -> Image.Image:
    base = Image.new("RGBA", rgba.size, fond)
    return Image.alpha_composite(base, rgba).convert("RGB")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("slug", help="identifiant du produit, ex. dragon-articule")
    parser.add_argument("photos", nargs="+", type=Path)
    parser.add_argument("--fond", default=FOND_DEFAUT, help="couleur du fond neutre (hex)")
    parser.add_argument("--modele", default="birefnet-general", help="modèle rembg")
    args = parser.parse_args()

    if not all(c.isalnum() or c == "-" for c in args.slug) or args.slug != args.slug.lower():
        print("slug invalide : minuscules, chiffres et tirets seulement", file=sys.stderr)
        return 2

    from rembg import new_session

    session = new_session(args.modele)
    sortie = RACINE / "public" / "products" / args.slug
    sortie.mkdir(parents=True, exist_ok=True)

    for n, chemin in enumerate(args.photos, start=1):
        with Image.open(chemin) as brute:
            image = ImageOps.exif_transpose(brute).convert("RGB")  # orientation, puis EXIF abandonné
        image.thumbnail((3000, 3000), Image.LANCZOS)
        cadre = cadrer(harmoniser(detourer(image, session)))
        masque = ombre(cadre)
        detouree = poser(cadre, masque, DENSITE_DETOUREE)
        detouree.save(sortie / f"photo-{n}.webp", "WEBP", quality=88, method=6)
        detouree.resize((800, 800), Image.LANCZOS).save(sortie / f"photo-{n}-800.webp", "WEBP", quality=84, method=6)
        plein = sur_fond(poser(cadre, masque, DENSITE_FOND), args.fond)
        plein.save(sortie / f"photo-{n}-fond.webp", "WEBP", quality=86, method=6)
        plein.resize((600, 600), Image.LANCZOS).save(sortie / f"photo-{n}-600.webp", "WEBP", quality=82, method=6)
        print(f"photo-{n} : {chemin.name} → {sortie.relative_to(RACINE)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
