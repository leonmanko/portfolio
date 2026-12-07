# Portfolio de Léon Manko Mwamba

Site portfolio personnel, bilingue français / anglais, pour Léon Manko Mwamba
(IT · Software, Networks & AI, Lubumbashi, RDC). Hébergement gratuit sur Vercel (offre Hobby).

## Fichiers de référence (à lire avant de coder)

- `docs/DESIGN.md` : la spécification visuelle complète (couleurs, typographie, sections, globe, animations, mobile).
- `content/fr.json` et `content/en.json` : TOUT le texte du site. Aucune autre source de texte.
- `design/hero-reference.html` : la maquette validée du hero, à ouvrir dans un navigateur. C'est la référence visuelle.
- `design/globe-topo-reference.js` : les algorithmes de la maquette (globe en points, arcs, carte topographique).

## Règles non négociables

1. **Aucun contenu inventé.** Pas de chiffre, de client, de témoignage, de projet ou de compétence qui ne soit pas dans `content/*.json`. S'il manque une info, laisse un TODO visible dans le code et signale-le.
2. **Parité FR / EN.** Chaque texte existe dans les deux langues. Les clés de `fr.json` et `en.json` doivent rester identiques.
3. **Slogan fixe** : « J'écris le code. Je câble le réseau. » / « I write the code. I wire the network. » Ne pas le reformuler.
4. **Couleurs à rôle unique** (voir DESIGN.md) : bleu `#3B7BFF` = interactif et technique ; cuivre `#E39462` = lieux uniquement (Lubumbashi, Kolwezi). Pas d'autre couleur d'accent.
5. **Interdits visuels** : dégradés violet/bleu, effets de verre (glassmorphism, backdrop-blur), ombres lumineuses (glow), icônes dans des cercles, décor sans signification, textes génériques (« passionné par l'innovation »…).
6. **Accessibilité** : contraste AA minimum (4,5:1 pour le texte normal), focus clavier visible, navigation complète au clavier, `prefers-reduced-motion` respecté partout, attributs `lang` corrects.
7. **Performance** : le site doit rester rapide sur une connexion mobile en RDC. Budget en section « Performance » de DESIGN.md. La 3D se charge après le contenu et a un repli sans WebGL.
8. **Projets sans images pour l'instant** : les cartes de projets sont en texte seul. Le champ `image` existe déjà (valeur `null`) : quand une image sera ajoutée, la carte doit l'afficher sans modifier le composant.
9. **Coût zéro** : pas de service payant, pas de backend, pas de base de données. Site statique (`output: 'export'`).

## Stack technique

- Next.js (dernière version stable, App Router) + TypeScript strict.
- Styles : CSS Modules ou Tailwind CSS (au choix, mais les couleurs et tailles viennent des variables CSS de DESIGN.md).
- Polices via `next/font/google` (auto-hébergées au build) : Unbounded, Instrument Serif, Space Grotesk, JetBrains Mono.
- 3D : three.js (directement, ou via @react-three/fiber si plus simple), chargé en `dynamic import` côté client uniquement.
- Animations : GSAP + ScrollTrigger. Défilement fluide : Lenis (désactivé si reduced-motion).
- Données géographiques du globe : `world-atlas` (land-110m) + `topojson-client` + `d3-geo`, utilisés dans un SCRIPT DE BUILD qui génère `public/data/globe-dots.json`. Rien de tout ça n'est envoyé au navigateur.
- i18n : routes `/fr` et `/en` (segment `[locale]`, `generateStaticParams`), dictionnaires = `content/*.json`. `/` redirige vers `/fr`.

## Structure attendue

```
app/[locale]/layout.tsx, page.tsx
components/  (Header, Hero, Globe, Marquee, About, Experience, Projects, ProjectCard, Stack, Contact, Footer, TopoBackground, Grain)
content/     fr.json, en.json (copiés depuis ce kit)
lib/         i18n.ts, motion.ts
scripts/     build-globe-dots.mjs, build-topo.mjs
public/data/ globe-dots.json, topo.svg (générés)
```

## Commandes

- `npm run dev` : développement
- `npm run build` : build statique (doit passer sans erreur ni warning TypeScript)
- `npm run lint`
- `npm run data` : régénère `globe-dots.json` et `topo.svg`

## Définition de « terminé » pour chaque étape

- Le build passe, le lint passe, aucune erreur dans la console du navigateur.
- Vérifié en 360, 390, 768, 1024 et 1440 px de large.
- Vérifié au clavier et avec reduced-motion activé.
- Les deux langues affichent le bon texte.
- Résume ce que tu as fait, ce qui reste, et les faiblesses que tu vois. Ne prétends pas que c'est parfait.
