# Site de présentation de MoyenneLive

En ligne sur https://moyenne-live.decraemer.org (GitHub Pages, branche `main`, dossier racine).
Chaque envoi sur `main` met le site à jour en une à deux minutes.

À ne pas confondre avec https://moyennelive.decraemer.org (dépôt `moyennelive`) : confidentialité, aide et vidéo.

## Pages

| Adresse | Fichier |
|---|---|
| `/` | `index.html` |
| `/fonctions/` | `fonctions/index.html` |
| `/fonctionnement/` | `fonctionnement/index.html` |
| `/versions/` | `versions/index.html` |

Pas de compilation ni de dépendance : HTML, une feuille de style, deux scripts. L'en-tête et le pied de page sont répétés dans chaque page.

## Publier une nouvelle version de l'app

1. `versions/index.html` : ajouter un `<li>` en haut de `<ol class="histoire">`, avec la date Android et la date iPhone.
2. `fonctions/index.html` : ajouter les fonctions, avec l'étiquette `<span class="depuis n13">1.4</span>`.
3. `index.html` : `softwareVersion` dans le bloc JSON-LD, la bande des versions et son titre, et la FAQ si besoin.
4. Captures : mode démo uniquement, 1290 × 2796, à convertir en `assets/img/<nom>-440.webp` et `<nom>-800.webp`.

## Changer le style ou les scripts

Augmenter le numéro `?v=` de `site.css` et `site.js` dans chaque page : sans ça, les visiteurs gardent l'ancien fichier pendant une dizaine de minutes.

## Règles

- Jamais de vraies données d'élève, seulement le mode démo (Camille, Hugo et Sophie sont fictifs).
- Ne rien annoncer qui n'existe pas encore dans la version publiée (notifications, Play Store, iPad).
- Les moyennes sont toujours « indicatives » : celles du bulletin font foi.
- Garder la mention d'indépendance vis-à-vis d'ÉcoleDirecte et le badge App Store officiel, non modifié.
- Aucun script ni service externe : le site annonce qu'il ne dépose pas de cookie et ne mesure pas son audience.

## Calcul

`assets/js/moyenne.js` reprend le calcul de l'app (`src/average.ts`) avec les notes du mode démo. Si l'app change son calcul, changer aussi ce fichier. Repères : 12,59 au départ, 12,72 avec un 20 coefficient 1 en maths, 13,00 avec un 20 coefficient 5.

Police : Inter, licence SIL OFL (`assets/fonts/LICENCE-Inter.txt`). Les appareils Apple utilisent leur police système.
