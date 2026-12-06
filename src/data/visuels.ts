// Emplacements photo nommés (brief de refonte, décembre 2026).
// Pour chaque produit, deux images dans src/assets/produits/ :
//   <slug>-detouree.webp  produit détouré, fond transparent (carte, hero)
//   <slug>-coupee.webp    produit coupé qui montre l'intérieur, ou photo d'ambiance (« Doux dedans »)
// Déposer le fichier suffit : le site le prend au prochain build. Tant qu'il manque,
// on garde la photo actuelle du produit (aucune image générée).
// Seules de vraies photos de Double Sestry. Les sœurs ne montrent jamais leur visage.
import type { ImageMetadata } from 'astro';
import { trouver } from './produits';

const emplacements = import.meta.glob<{ default: ImageMetadata }>('../assets/produits/*.{webp,png,jpg,jpeg}', { eager: true });
// Les visuels générés (catalogue-*) et les photos où l'on voit le visage des sœurs (soeurs, sac) restent sur le disque mais ne sont jamais publiés.
const photos = import.meta.glob<{ default: ImageMetadata }>(['../assets/photos/*.{jpg,jpeg,png,webp}', '!../assets/photos/{catalogue-*,soeurs.*,sac.*}'], { eager: true });

export type Usage = 'detouree' | 'coupee';
export type Visuel = { src: ImageMetadata; definitif: boolean };

/** Photo actuelle utilisée tant que l'emplacement « coupée » est vide. */
const provisoireCoupee: Record<string, string> = {
  'la-sestry': 'livraison-sestry-assiette.jpg',
  pastels: 'pastels.jpg',
  'la-choco': 'choco.jpg',
};

function emplacement(slug: string, usage: Usage): ImageMetadata | undefined {
  // Le .webp est le format attendu ; la-sestry-detouree.png est le recadrage provisoire du hero,
  // qui a besoin de son masque elliptique : il n'est pas pris pour la carte.
  const exts = usage === 'detouree' ? ['webp'] : ['webp', 'jpg', 'jpeg', 'png'];
  for (const e of exts) {
    const m = emplacements[`../assets/produits/${slug}-${usage}.${e}`];
    if (m) return m.default;
  }
}

/** L'image d'un produit pour un usage, avec la photo actuelle en relais. */
export function visuel(slug: string, usage: Usage): Visuel | undefined {
  const ok = emplacement(slug, usage);
  if (ok) return { src: ok, definitif: true };
  const f = usage === 'coupee' ? provisoireCoupee[slug] ?? trouver(slug)?.photo : trouver(slug)?.photo;
  const m = f ? photos[`../assets/photos/${f}`] : undefined;
  return m ? { src: m.default, definitif: false } : undefined;
}
