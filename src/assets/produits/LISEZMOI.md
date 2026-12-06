# Photos produits — emplacements nommés

Un fichier par produit et par usage. Déposer le fichier avec le bon nom, puis relancer `npm run build`.

| Produit | Détourée (carte, fond transparent) | Coupée (« Doux dedans ») |
|---|---|---|
| La Sestry | `la-sestry-detouree.webp` | `la-sestry-coupee.webp` |
| Pastels | `pastels-detouree.webp` | `pastels-coupee.webp` |
| La Choco | `la-choco-detouree.webp` | `la-choco-coupee.webp` |
| Lotus | `lotus-detouree.webp` | — |
| Bissap | `bissap-detouree.webp` | — |

- Détourée : WebP avec transparence, produit centré, carré, au moins 1200 × 1200 px.
- Coupée : WebP ou JPG, au moins 1600 px de large, qui montre l'intérieur (poulet-fromage, garniture du pastel, chocolat-noisette).
- Seulement de vraies photos de Double Sestry, aucune image générée. Mains seulement, jamais de visage.
- Tant qu'un fichier manque, le site garde la photo actuelle (voir `src/data/visuels.ts`).
- `la-sestry-detouree.png` est le recadrage provisoire du hero (vraie photo, masque elliptique en CSS). Il sera remplacé par `la-sestry-detouree.webp`.
