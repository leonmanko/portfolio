# Prompts pour Claude Code — dans l'ordre

Copie chaque prompt tel quel, un par un. Attends que l'étape soit finie et vérifiée (le site tourne, rien de cassé) avant de passer à la suivante. Si quelque chose ne te plaît pas, dis-le à Claude Code avant d'avancer.

Astuce : pour les grosses étapes (01, 04, 08), demande d'abord un plan (« fais-moi d'abord un plan, ne code pas encore »), relis-le, puis valide.

---

## 00 — Prise de connaissance (ne code rien)

```
Lis entièrement CLAUDE.md, docs/DESIGN.md, content/fr.json, content/en.json, design/globe-topo-reference.js et ouvre design/hero-reference.html pour comprendre la maquette.

Ne code rien pour l'instant. Réponds avec :
1. ton résumé du projet en 10 lignes maximum ;
2. le plan des étapes que tu proposes ;
3. les incohérences, risques ou informations manquantes que tu repères dans ces fichiers ;
4. tes questions, s'il y en a.
```

## 01 — Initialisation du projet

```
Initialise le projet selon CLAUDE.md :
- Next.js (dernière version stable, App Router), TypeScript strict, ESLint, export statique (output: 'export').
- Routes /fr et /en via un segment [locale] avec generateStaticParams ; / redirige vers /fr. Les dictionnaires sont content/fr.json et content/en.json (copie-les dans le projet), avec un type TypeScript dérivé de fr.json et une vérification au build que en.json a exactement les mêmes clés.
- Les variables CSS de docs/DESIGN.md (section 2), les 4 polices via next/font/google avec uniquement les graisses listées en section 3, les styles de focus et le reset de base.
- Une page qui affiche simplement le nom et le slogan dans la bonne langue, pour vérifier que tout fonctionne.
- Le favicon assets/favicon.svg.
Vérifie que npm run build et npm run lint passent, puis résume.
```

## 02 — Fond, grain, header

```
Implémente :
1. scripts/build-topo.mjs qui génère public/data/topo.svg selon DESIGN.md section 8 (reprends l'algorithme build() de design/globe-topo-reference.js, partie contours). Ajoute le script "data" dans package.json. Vérifie la taille du fichier (< 80 Ko) et simplifie les chemins si besoin.
2. Le composant TopoBackground (le SVG en fond du hero) et Grain (bruit SVG sur toute la page, opacité 0.06, pointer-events none).
3. Le Header complet (DESIGN.md section 5) avec la navigation vers les ancres des sections, le sélecteur FR/EN qui garde la section en cours, le bouton « Parlons-en » vers #contact, et le menu mobile plein écran accessible (focus piégé, fermeture avec Échap, aria-expanded).
4. Lenis pour le défilement fluide, désactivé si prefers-reduced-motion.
Compare visuellement avec design/hero-reference.html.
```

## 03 — Hero (sans le globe)

```
Implémente le Hero selon DESIGN.md section 6.1 et design/hero-reference.html, SANS le globe pour l'instant (laisse un emplacement réservé de la bonne taille, en position absolue à droite) :
- le nom en deux lignes avec les bons z-index (LÉON au-dessus du futur globe, MANKO en dessous) ;
- le slogan en Instrument Serif avec « code » et « réseau » en italique bleu ;
- le rôle et la description à droite, sur fond --bg ;
- les boutons, l'indicateur SCROLL et les deux cartes d'info (carré cuivre devant KOLWEZI) ;
- la version mobile décrite en section 10.
Tout le texte vient de content/*.json. Vérifie en 360, 390, 768, 1024 et 1440 px.
```

## 04 — Le globe (élément signature)

```
Implémente le globe selon DESIGN.md section 7. Commence par me proposer un plan (librairie three.js seule ou @react-three/fiber, et pourquoi), puis code après validation.

1. scripts/build-globe-dots.mjs : génère public/data/globe-dots.json à partir de world-atlas (land-110m), topojson-client et d3-geo (geoContains). Ces paquets sont des dépendances de développement uniquement. Vérifie que le JSON fait moins de 60 Ko.
2. Le composant Globe (client uniquement, dynamic import, ssr: false) : points des terres et des océans avec taille et opacité selon la profondeur, disque à 62 % d'opacité, trois anneaux fins, arcs depuis Lubumbashi avec paquets animés, point cuivre pulsant + libellé LUBUMBASHI, point Kolwezi, orbite avec satellite, oscillation lente, légère inclinaison à la souris avec amortissement.
3. Le repli SVG statique (sans WebGL, reduced-motion, appareil faible), généré au build avec les mêmes données.
4. Performance : pause hors écran (IntersectionObserver), devicePixelRatio plafonné à 2, dispose complet au démontage, version mobile allégée.
Référence visuelle : design/hero-reference.html (la maquette en SVG). Le rendu three.js doit être au moins aussi beau, sans halo flou ni dégradé.
```

## 05 — Bandeau, À propos, Expérience

```
Implémente le bandeau défilant (DESIGN.md 6.2, vitesse liée au scroll avec GSAP, arrêté si reduced-motion, aria-hidden), la section À propos (6.3) et la section Expérience (6.4). Respecte la hiérarchie : VEXYON beaucoup plus grand que Rawbank. Tout le texte vient de content/*.json.
```

## 06 — Projets (texte seul)

```
Implémente la section Projets selon DESIGN.md 6.5 :
- Composant ProjectCard piloté par les données de content/*.json (numéro, statut, titre, description, chiffres-clés, stack, liens).
- Pas d'images pour l'instant : si image vaut null, rien n'est affiché à la place (pas de bloc vide). Si une image est ajoutée plus tard (chemin dans le JSON + fichier dans public/projects/), elle doit s'afficher en haut de la carte en 16:10 avec next/image, sans toucher au composant. Prévois et teste ce cas avec une image temporaire, puis retire-la.
- La grille sans trou sur desktop, tablette et mobile.
- Survol : bordure bleue et légère montée. Liens externes avec rel="noopener noreferrer".
```

## 07 — Stack, Contact, Footer

```
Implémente :
- la section Stack (DESIGN.md 6.6) : groupes en grille, technos en chips, sans barres de niveau ni logos ;
- la section Contact (6.7) avec l'e-mail géant en mailto, l'heure en direct de Lubumbashi (Intl.DateTimeFormat, timeZone 'Africa/Lubumbashi', mise à jour chaque minute, rendue côté client sans erreur d'hydratation), les boutons WhatsApp, GitHub et LinkedIn ;
- le Footer (6.8) ;
- la barre d'action fixe en bas sur mobile qui apparaît après le hero (section 10).
```

## 08 — Animations

```
Ajoute les animations GSAP + ScrollTrigger selon DESIGN.md section 9, et rien de plus :
- l'apparition du nom lettre par lettre, puis du slogan, puis du reste (< 1,6 s au total) ;
- l'apparition des sections au scroll (une seule fois) ;
- les transitions de survol.
Avec prefers-reduced-motion : aucune animation de mouvement. Vérifie qu'il n'y a pas de saut de mise en page (CLS) au chargement et que le texte reste lisible si le JavaScript ne se charge pas.
```

## 09 — SEO et partage

```
Ajoute le SEO selon DESIGN.md section 12 : metadata par langue depuis content/*.json, Open Graph et Twitter Card, image OG 1200×630 générée au build (nom + slogan sur fond --bg, polices du site), hreflang fr/en/x-default, sitemap.xml, robots.txt, JSON-LD Person (nom, poste, sameAs GitHub et LinkedIn). L'URL de base vient d'une variable d'environnement NEXT_PUBLIC_SITE_URL (par défaut https://leonmanko.vercel.app).
```

## 10 — Audit qualité (sois sévère)

```
Fais un audit complet et sévère du site, puis corrige ce que tu trouves :
1. npm run build et npm run lint sans erreur ni avertissement.
2. Lighthouse en mode mobile : objectifs de DESIGN.md section 11. Donne les scores avant et après.
3. Accessibilité : contrastes (vérifie chaque couleur de texte), navigation au clavier de bout en bout, focus visible, ordre des titres, textes alternatifs, lang, reduced-motion.
4. Responsive : 360, 390, 768, 1024, 1440 et 1920 px, en portrait et en paysage sur mobile.
5. Parité FR/EN : aucun texte en dur dans les composants, aucune clé manquante.
6. Contenu : vérifie que rien n'a été inventé par rapport à content/*.json.
7. Globe : repli SVG fonctionnel sans WebGL, aucune fuite mémoire en naviguant.
Termine par la liste de ce qui reste imparfait.
```

## 11 — Mise en ligne gratuite (Vercel)

```
Prépare la mise en ligne sur Vercel (offre Hobby, gratuite) :
1. Vérifie que .gitignore est correct et qu'aucun secret n'est dans le dépôt.
2. Écris un README.md pour le dépôt (description, commandes, comment ajouter un projet).
3. Explique-moi pas à pas comment créer le dépôt GitHub (par exemple leonmanko/portfolio), pousser le code, l'importer sur vercel.com et obtenir l'adresse https://leonmanko.vercel.app. Ne pousse rien et ne crée rien toi-même sans mon accord.
```

## 12 — Plus tard : ajouter les captures d'un projet

```
Ajoute une image au projet « <id du projet> » : le fichier est <chemin de l'image>. Optimise-la (WebP, largeur max 1600px), place-la dans public/projects/, renseigne le champ image dans content/fr.json et content/en.json avec un texte alternatif dans chaque langue, puis vérifie l'affichage.
```
