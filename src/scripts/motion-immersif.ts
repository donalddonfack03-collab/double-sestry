/**
 * Variante immersive de l'accueil — interactions et mouvement (GSAP : Core, Timeline, ScrollTrigger, SplitText).
 *
 * Un seul vocabulaire de mouvement pour tout le parcours :
 * - TITRES : lignes qui montent derrière un masque (yPercent 118 → 0, power4.out) ;
 * - PHOTOS : masque qui s'ouvre du bas (clip-path) et léger dézoom de l'image (1,14 → 1) ;
 * - TEXTES et BOUTONS : montée douce de 16 px avec fondu, en cascade (0,08 s) ;
 * - POINTS NUMÉROTÉS (table, index, récit, frise) : apparition par mise à l'échelle ;
 * - FILETS : tracés de gauche à droite.
 * Chaque apparition ne se joue qu'une fois ; rien n'est épinglé : le défilement reste naturel.
 * Seuls transform, opacity et clip-path sont animés (aucun décalage de mise en page).
 *
 * Animations réduites : aucun mouvement, tout est visible ; la fiche du hero et la vitrine
 * fonctionnent quand même (ouverture, fermeture et changement de photo instantanés).
 * Sans JavaScript : tout le contenu reste visible (les états cachés ne sont posés qu'ici).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const html = document.documentElement;
const w = window as typeof window & { __dsIntro?: number };
if (w.__dsIntro) clearTimeout(w.__dsIntro);
let introAJouer = html.classList.contains('intro-attente');
const libererIntro = () => html.classList.remove('intro-attente');

const un = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const tous = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const mobile = () => matchMedia('(max-width: 860px)').matches;
const num = (i: number) => String(i + 1).padStart(2, '0');

/** Vrai quand les animations sont permises (pas de « réduire les animations »). */
let animer = false;
let ordi = false;

const EFFACE = 'opacity,visibility,transform,clipPath,transition';
const DEBUT = 'top 86%';

/* =====================================================================
   Vocabulaire commun
   ===================================================================== */
function lignes(titre: HTMLElement, splits: SplitText[], duree = ordi ? 1 : 0.85) {
  const cibles = titre.children.length ? (Array.from(titre.children) as HTMLElement[]) : [titre];
  const decoupes = cibles.map((c) => SplitText.create(c, { type: 'lines', mask: 'lines', linesClass: 'ds-ligne', aria: 'none' }));
  splits.push(...decoupes);
  return gsap.timeline({ onComplete: () => { decoupes.forEach((d) => d.revert()); gsap.set(titre, { clearProps: EFFACE }); } })
    .set(titre, { opacity: 1 })
    .from(decoupes.flatMap((d) => d.lines), { yPercent: 118, duration: duree, ease: 'power4.out', stagger: 0.09 });
}
const cacherMasque = (cadre: HTMLElement) => {
  gsap.set(cadre, { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set(un('img', cadre), { scale: 1.14, transition: 'none' });
};
const ouvrirMasque = (cadres: HTMLElement[], tl: gsap.core.Timeline, pos: gsap.Position = 0) =>
  tl.to(cadres, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'power4.out', stagger: 0.12, clearProps: 'clipPath' }, pos)
    .to(cadres.map((c) => un('img', c)), { scale: 1, duration: 1.5, ease: 'power3.out', stagger: 0.12, clearProps: EFFACE }, '<');
const cacherMontee = (els: (Element | null)[]) => gsap.set(els.filter(Boolean), { opacity: 0, y: 16 });
const montee = (els: (Element | null)[], tl: gsap.core.Timeline, pos: gsap.Position = 0, stagger = 0.08) =>
  tl.to(els.filter(Boolean), { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger, clearProps: EFFACE }, pos);

const vus = new WeakSet<Element>();
function auDefilement(ctx: gsap.Context, declencheur: Element | null, jouer: () => void, start = DEBUT) {
  if (!declencheur || vus.has(declencheur)) return false;
  ScrollTrigger.create({ trigger: declencheur, start, once: true, onEnter: () => { vus.add(declencheur); ctx.add(jouer); } });
  return true;
}

/* =====================================================================
   1. Hero : points numérotés et fiche (fonctionnent toujours)
   ===================================================================== */
const hero = un('.hero');
const fiche = un('#fiche');
const points = tous<HTMLButtonElement>('.point');
const corpsDe = (i: number) => un(`.fiche__corps[data-i="${i}"]`, fiche!);
const enHaut = (i: number) => un<HTMLElement>(`.point[data-i="${i}"]`)?.dataset.haut !== undefined;
let ouverte = -1;

function etatPoints(i: number) {
  points.forEach((b) => b.setAttribute('aria-expanded', String(Number(b.dataset.i) === i)));
  hero?.classList.toggle('fiche-ouverte', i >= 0);
}
function zoomer(i: number) {
  if (!animer) return;
  const z = un('.table__zoom');
  const p = un<HTMLElement>(`.point[data-i="${i}"]`);
  if (i < 0 || !p) { gsap.to(z, { scale: 1, duration: 0.9, ease: 'power3.inOut' }); return; }
  gsap.to(z, { scale: ordi ? 1.06 : 1.04, transformOrigin: `${p.style.left} ${p.style.top}`, duration: 1.2, ease: 'power3.out' });
}
/** Mobile : la fiche est un panneau en bas d'écran ; le plat choisi remonte au-dessus. */
function degager(i: number) {
  if (!mobile() || !fiche) return;
  requestAnimationFrame(() => {
    const p = un(`.point[data-i="${i}"]`)?.getBoundingClientRect();
    if (!p) return;
    const marge = p.bottom + 16 - (innerHeight - 12 - fiche.offsetHeight);
    if (marge > 0) scrollBy({ top: marge, behavior: animer ? 'smooth' : 'auto' });
  });
}
function remplir(i: number) {
  tous('.fiche__corps', fiche!).forEach((c) => { c.hidden = Number(c.dataset.i) !== i; });
  const titre = un('h2', corpsDe(i)!);
  if (titre) fiche!.setAttribute('aria-labelledby', titre.id);
  fiche!.classList.toggle('fiche--haut', enHaut(i));
}
function apparitionContenu(corps: HTMLElement, tl: gsap.core.Timeline, pos: number) {
  const titre = un('h2', corps);
  if (titre) {
    const s = SplitText.create(titre, { type: 'lines', mask: 'lines', linesClass: 'ds-ligne', aria: 'none' });
    tl.from(s.lines, { yPercent: 115, duration: 0.8, ease: 'power4.out', onComplete: () => s.revert() }, pos);
  }
  tl.from(tous('.fiche__haut, .fiche__desc, .puces li, .fiche__bas', corps), { y: 12, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05, clearProps: EFFACE }, pos + 0.08);
}
function entree(i: number) {
  remplir(i);
  fiche!.hidden = false;
  degager(i);
  if (!animer) return;
  gsap.killTweensOf(fiche);
  const tl = gsap.timeline()
    .fromTo(fiche, { clipPath: 'inset(100% 0% 0% 0%)', y: 28 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 0.75, ease: 'power4.out', clearProps: 'clipPath,transform' })
    .from(un('.fiche__fermer', fiche!), { opacity: 0, rotation: -90, duration: 0.5, ease: 'power3.out', clearProps: EFFACE }, 0.3);
  apparitionContenu(corpsDe(i)!, tl, 0.12);
}
function sortie(apres?: () => void) {
  if (!animer) { fiche!.hidden = true; apres?.(); return; }
  gsap.killTweensOf(fiche);
  gsap.to(fiche, { clipPath: 'inset(100% 0% 0% 0%)', y: 20, duration: 0.45, ease: 'power3.in',
    onComplete: () => { fiche!.hidden = true; gsap.set(fiche, { clearProps: 'clipPath,transform' }); apres?.(); } });
}
/** Un plat à l'autre, fiche ouverte au même endroit : seul le contenu change. */
function changer(i: number) {
  if (!animer) { remplir(i); degager(i); return; }
  const avant = tous('.fiche__corps', fiche!).find((c) => !c.hidden);
  gsap.timeline()
    .to(avant ?? [], { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.28, ease: 'power3.in', clearProps: 'clipPath' })
    .add(() => { remplir(i); degager(i); })
    .add(() => {
      const corps = corpsDe(i)!;
      const tl = gsap.timeline().fromTo(corps, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power4.out', clearProps: 'clipPath' });
      apparitionContenu(corps, tl, 0.05);
    });
}
function ouvrir(i: number) {
  if (i === ouverte) { fermer(); return; }          // même point : la fiche se referme
  const avant = ouverte;
  ouverte = i;
  etatPoints(i);
  zoomer(i);
  if (avant < 0 || fiche!.hidden) entree(i);
  else if (enHaut(avant) === enHaut(i) || mobile()) changer(i);
  else sortie(() => { if (ouverte === i) entree(i); });   // la fiche change de côté
}
function fermer(rendreFocus = false) {
  if (ouverte < 0) return;
  const i = ouverte;
  ouverte = -1;
  etatPoints(-1);
  zoomer(-1);
  sortie();
  if (rendreFocus) un<HTMLElement>(`.point[data-i="${i}"]`)?.focus({ preventScroll: true });
}
if (hero && fiche) {
  un('#points')?.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('.point');
    if (!b) return;
    ouvrir(Number(b.dataset.i));
    // Au clavier (Entrée, Espace), la lecture continue dans la fiche ; Échap ramène au point.
    if ((e as MouseEvent).detail === 0 && ouverte >= 0) fiche.focus({ preventScroll: true });
  });
  un('.fiche__fermer', fiche)?.addEventListener('click', () => fermer(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouverte >= 0 && !document.querySelector('dialog[open]')) fermer(true); });
  document.addEventListener('click', (e) => {         // un clic ailleurs referme la fiche
    const t = e.target as Element;
    if (ouverte >= 0 && !t.closest('#fiche, .point, dialog, [data-cart-open]')) fermer();
  });
  // Mobile : le panneau se retire quand on quitte la table.
  const table = un('.table');
  if (table) new IntersectionObserver(([v]) => { if (!v.isIntersecting && mobile()) fermer(); }, { threshold: 0 }).observe(table);
}

/* =====================================================================
   2. Vitrine : la photo suit la douceur lue (fonctionne aussi sans animation)
   ===================================================================== */
const photos = tous('.scene__photo');
const liensRail = tous<HTMLAnchorElement>('.rail a');
const n = un('.scene__n');
let scene = 0;
function changerScene(i: number) {
  if (i === scene || !photos.length) return;
  const avant = scene; scene = i;
  liensRail.forEach((a) => (Number(a.dataset.i) === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  if (!animer || !ordi) {
    photos.forEach((f, k) => { gsap.set(f, { clearProps: 'clipPath' }); f.classList.toggle('on', k <= i); });
    if (n) n.textContent = num(i);
    return;
  }
  photos.forEach((f, k) => {
    gsap.killTweensOf(f); gsap.killTweensOf(f.firstElementChild);
    if (i > avant && k > avant && k <= i) {          // on avance : les nouvelles photos montent par un masque
      f.classList.add('on');
      gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'power4.out' });
      gsap.fromTo(f.firstElementChild, { scale: 1.14 }, { scale: 1, duration: 1.4, ease: 'power3.out' });
    } else if (i < avant && k > i && k <= avant) {   // on recule : elles redescendent
      gsap.to(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.8, ease: 'power3.inOut', onComplete: () => { f.classList.remove('on'); gsap.set(f, { clearProps: 'clipPath' }); } });
    }
  });
  if (n) {
    const sens = i > avant ? 1 : -1;
    gsap.timeline()
      .to(n, { yPercent: -110 * sens, duration: 0.25, ease: 'power3.in' })
      .add(() => { n.textContent = num(i); })
      .fromTo(n, { yPercent: 110 * sens }, { yPercent: 0, duration: 0.45, ease: 'power3.out' });
  }
}
tous('.chapitre').forEach((ch) => ScrollTrigger.create({ trigger: ch, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && changerScene(Number(ch.dataset.i)) }));
liensRail.forEach((a) => a.addEventListener('click', (e) => {
  const cible = un(a.getAttribute('href')!);
  if (!cible) return;
  e.preventDefault();
  cible.scrollIntoView({ behavior: animer ? 'smooth' : 'auto', block: 'center' });
}));

/* =====================================================================
   3. Mouvement (désactivé si « animations réduites »)
   ===================================================================== */
const polices = Promise.race([
  document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve(),
  new Promise<void>((r) => setTimeout(r, 800)),
]);
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: reduce)', () => { animer = false; libererIntro(); });

mm.add(
  {
    ordi: '(min-width: 861px) and (prefers-reduced-motion: no-preference)',
    mob: '(max-width: 860px) and (prefers-reduced-motion: no-preference)',
  },
  (ctx) => {
    animer = true;
    ordi = !!ctx.conditions?.ordi;
    const splits: SplitText[] = [];
    html.classList.add('motion-gsap');

    try {
      /* --- Introduction du hero --- */
      if (introAJouer) {
        introAJouer = false;
        polices.then(() => ctx.add(() => { try { introHero(splits); } finally { libererIntro(); } }));
      }

      /* --- Parallaxe légère (ordinateur) : la table glisse, le titre remonte à peine --- */
      if (ordi && hero) {
        const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to('.table__parallaxe', { yPercent: 6, ease: 'none', scrollTrigger: st });
        gsap.to('.hero__titre', { y: -40, ease: 'none', scrollTrigger: { ...st } });
      }

      /* --- En-têtes de section : surtitre, titre ligne par ligne, texte --- */
      tous('.tete').forEach((tete) => {
        if (vus.has(tete)) return;
        const titre = un('.tete__titre', tete)!;
        const autres = tous(':scope > *:not(div), :scope > div > *', tete).filter((e) => e !== titre);
        gsap.set(titre, { opacity: 0 }); cacherMontee(autres);
        auDefilement(ctx, tete, () => {
          const tl = gsap.timeline();
          tl.add(lignes(titre, splits), 0.1);
          montee(autres, tl, 0);
        });
      });

      /* --- Vitrine : chaque douceur se raconte ; sur mobile, sa photo s'ouvre --- */
      tous('.chapitre').forEach((ch) => {
        if (vus.has(ch)) return;
        const titre = un('.chapitre__titre', ch)!;
        const cadre = un('.chapitre__photo', ch);
        const autres = tous('.chapitre__compteur, .chapitre__desc, .puces li, .formats li, .lien', ch);
        gsap.set(titre, { opacity: 0 }); cacherMontee(autres);
        if (!ordi && cadre) cacherMasque(cadre);
        auDefilement(ctx, ch, () => {
          const tl = gsap.timeline();
          if (!ordi && cadre) ouvrirMasque([cadre], tl);
          tl.add(lignes(titre, splits), ordi ? 0 : 0.2);
          montee(autres, tl, ordi ? 0.15 : 0.35, 0.05);
        }, ordi ? 'top 70%' : 'top 85%');
      });
      if (ordi) {
        const cadre = un('.scene__cadre');
        if (cadre && !vus.has(cadre)) {
          gsap.set(cadre, { clipPath: 'inset(100% 0% 0% 0%)' });
          gsap.set(tous('.rail a'), { opacity: 0, scale: 0.6 });
          auDefilement(ctx, cadre, () => {
            const tl = gsap.timeline();
            tl.to(cadre, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.out', clearProps: 'clipPath' })
              .to(tous('.rail a'), { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out', stagger: 0.06, clearProps: EFFACE }, 0.4);
          }, 'top 80%');
        }
      }

      /* --- Catalogue Bento : photos masquées, tuiles qui montent --- */
      const tuiles = tous('.tuile').filter((t) => !vus.has(t));
      tuiles.forEach((t) => {
        const cadre = t.classList.contains('tuile--photo') ? t : un('.tuile__photo', t);
        if (cadre) cacherMasque(cadre);
        cacherMontee([t.classList.contains('tuile--photo') ? null : t]);
      });
      if (tuiles.length) ScrollTrigger.batch(tuiles, { start: 'top 88%', once: true, onEnter: (lot) => ctx.add(() => {
        const tl = gsap.timeline();
        lot.forEach((t) => vus.add(t));
        const textes = lot.filter((t) => !t.classList.contains('tuile--photo'));
        montee(textes, tl, 0, 0.1);
        const cadres = lot.map((t) => (t.classList.contains('tuile--photo') ? t : un('.tuile__photo', t))).filter(Boolean) as HTMLElement[];
        if (cadres.length) ouvrirMasque(cadres, tl, 0.05);
        const formules = lot.flatMap((t) => tous('.formule', t));
        if (formules.length) { gsap.set(formules, { opacity: 0, y: 16 }); montee(formules, tl, 0.25, 0.1); }
      }) });

      /* --- Notre histoire : l'aplat se lève, l'arche s'ouvre, le récit se trace --- */
      const histoire = un('.histoire');
      if (histoire && !vus.has(histoire)) {
        const fenetre = un('.histoire__fenetre', histoire);
        const titre = un('.histoire__titre', histoire)!;
        const autres = tous('.histoire__texte > :not(.histoire__titre)', histoire);
        if (ordi) gsap.set(histoire, { clipPath: 'inset(6% 0% 0% 0%)' });
        if (fenetre) cacherMasque(fenetre);
        gsap.set(titre, { opacity: 0 }); cacherMontee(autres);
        auDefilement(ctx, histoire, () => {
          const tl = gsap.timeline();
          if (ordi) tl.to(histoire, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.out', clearProps: 'clipPath' }, 0);
          if (fenetre) ouvrirMasque([fenetre], tl, 0.1);
          montee(autres.slice(0, 1), tl, 0.3);
          tl.add(lignes(titre, splits), 0.4);
          montee(autres.slice(1), tl, 0.85, 0.1);
        }, 'top 80%');
      }
      [un('.recit'), un('.frise')].forEach((liste) => {
        if (!liste || vus.has(liste)) return;
        const etapes = tous(':scope > li', liste);
        const pts = tous('.recit__n, .frise__pt', liste);
        const titre = liste.classList.contains('frise') ? un('.parcours__titre') : null;
        gsap.set(liste, { '--trace': 0 }); cacherMontee(etapes); gsap.set(pts, { scale: 0.6 });
        if (titre) gsap.set(titre, { opacity: 0 });
        auDefilement(ctx, liste, () => {
          const tl = gsap.timeline();
          if (titre) tl.add(lignes(titre, splits), 0);
          tl.to(liste, { '--trace': 1, duration: 1.4, ease: 'power3.inOut', clearProps: '--trace' }, titre ? 0.2 : 0);
          montee(etapes, tl, titre ? 0.35 : 0.15, 0.12);
          tl.to(pts, { scale: 1, duration: 0.6, ease: 'back.out(2)', stagger: 0.12, clearProps: EFFACE }, '<');
        }, 'top 85%');
      });

      /* --- Témoignages --- */
      const guillemet = un('.avis__guillemet');
      const avis = [un('.avis__vedette blockquote'), un('.avis__vedette figcaption'), ...tous('.avis__liste > li'), un('.avis__lien')].filter((a): a is HTMLElement => !!a && !vus.has(a));
      if (avis.length) {
        cacherMontee(avis);
        if (guillemet) gsap.set(guillemet, { scale: 0.4, opacity: 0 });
        auDefilement(ctx, un('.avis__grille'), () => {
          const tl = gsap.timeline();
          avis.forEach((a) => vus.add(a));
          if (guillemet) tl.to(guillemet, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)', clearProps: EFFACE }, 0);
          montee(avis, tl, 0.1, 0.1);
        }, 'top 82%');
      }

      /* --- Dernier appel : l'aplat se lève, la signature se dévoile --- */
      const fin = un('.fin');
      if (fin && !vus.has(fin)) {
        const titre = un('.fin__titre', fin)!;
        const action = un('.fin__action', fin);
        const logo = un('.ds-mark', fin);
        const nom = un('.fin__nom', fin);
        const signature = un('.fin__sign .signature', fin);
        if (ordi) gsap.set(fin, { clipPath: 'inset(8% 3% 0% 3%)' });
        gsap.set(titre, { opacity: 0 }); cacherMontee([action, logo, nom]);
        gsap.set(signature, ordi ? { clipPath: 'inset(0% 100% 0% 0%)' } : { opacity: 0 });
        auDefilement(ctx, fin, () => {
          const tl = gsap.timeline();
          if (ordi) tl.to(fin, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.out', clearProps: 'clipPath' }, 0);
          tl.add(lignes(titre, splits), 0.25);
          montee([action], tl, 0.7);
          montee([logo, nom], tl, 0.9, 0.12);
          tl.to(signature, ordi ? { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power2.inOut', clearProps: EFFACE } : { opacity: 1, duration: 0.8, clearProps: EFFACE }, 1.1);
        }, 'top 85%');
      }

      /* --- Pied de page --- */
      const pied = un('.pied');
      if (pied && !vus.has(pied)) {
        const blocs = tous('.pied__grille > *, .pied__bas', pied);
        cacherMontee(blocs);
        auDefilement(ctx, pied, () => { montee(blocs, gsap.timeline(), 0, 0.08); }, 'top 95%');
      }
    } catch (e) {
      console.error('[motion-immersif]', e);
      html.classList.remove('motion-gsap');
      libererIntro();
    }

    return () => {
      animer = false;
      splits.forEach((s) => s.revert());
      html.classList.remove('motion-gsap');
    };
  },
);

/** Introduction synchronisée du hero : navigation, titre, table qui s'ouvre comme un iris, points, texte. */
function introHero(splits: SplitText[]) {
  if (!hero) return;
  const entete = tous('.announce, .site-header');
  const titre = un('.hero__titre', hero)!;
  const decoupes = (Array.from(titre.children) as HTMLElement[]).map((c) => SplitText.create(c, { type: 'lines', mask: 'lines', linesClass: 'ds-ligne', aria: 'none' }));
  splits.push(...decoupes);
  const fenetre = un('.table__fenetre', hero);
  const disque = un('.disque', hero);
  const pts = tous('.point b', hero);
  const elements = [...entete, un('.surtitre', hero), un('.hero__accroche', hero), un('.hero__actions', hero), ...tous('.chiffres li', hero), fenetre, disque, ...pts, un('.indice', hero), un('.table__zoom img', hero)].filter(Boolean) as HTMLElement[];
  const iris = ordi
    ? [{ clipPath: 'circle(0vw at 61% 54%)' }, { clipPath: 'circle(35vw at 61% 54%)', duration: 1.6, ease: 'power4.inOut' }]
    : [{ clipPath: 'inset(100% 0% 0% 0% round 46vw 46vw 0vw 0vw)' }, { clipPath: 'inset(0% 0% 0% 0% round 46vw 46vw 0vw 0vw)', duration: 1.2, ease: 'power4.out' }];

  gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => { decoupes.forEach((d) => d.revert()); gsap.set(elements, { clearProps: EFFACE }); },
  })
    .from(entete, { autoAlpha: 0, y: -12, duration: 0.6, stagger: 0.06 }, 0)
    .from(un('.surtitre', hero), { autoAlpha: 0, y: 12, duration: 0.6 }, 0.15)
    .from(decoupes.flatMap((d) => d.lines), { yPercent: 118, duration: ordi ? 1.1 : 0.9, ease: 'power4.out', stagger: 0.1 }, 0.25)
    .fromTo(fenetre, iris[0], iris[1], 0.2)
    .from(un('.table__zoom img', hero), { scale: 1.18, duration: 1.8 }, 0.2)
    .from(disque, ordi ? { x: 0, y: 0, autoAlpha: 0, duration: 1.1 } : { scale: 0.4, autoAlpha: 0, duration: 0.9 }, ordi ? 1.0 : 0.8)
    .from(pts, { autoAlpha: 0, scale: 0.4, duration: 0.6, ease: 'back.out(2)', stagger: 0.09 }, ordi ? 1.1 : 0.9)
    .from(un('.hero__accroche', hero), { autoAlpha: 0, y: 16, duration: 0.8 }, 0.8)
    .from(un('.hero__actions', hero), { autoAlpha: 0, y: 16, duration: 0.7 }, 0.95)
    .from(tous('.chiffres li', hero), { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08 }, 1.1)
    .from(un('.indice', hero), { autoAlpha: 0, y: 14, duration: 0.7 }, ordi ? 1.5 : 1.2);
}

// Nettoyage en quittant la page : timelines, ScrollTriggers et découpages sont défaits.
const nettoyer = () => mm.revert();
window.addEventListener('pagehide', (e) => { if (!e.persisted) nettoyer(); });
document.addEventListener('astro:before-swap', nettoyer, { once: true });
