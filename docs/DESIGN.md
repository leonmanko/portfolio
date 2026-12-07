# DESIGN.md — Portfolio Léon Manko Mwamba

Référence visuelle validée : `design/hero-reference.html` (le hero). Le reste du site prolonge ce style.

## 1. Concept

« J'écris le code. Je câble le réseau. » Léon travaille des deux côtés de l'IT. Le site le montre avec :
- un **nom géant** (impact, confiance) ;
- un **globe en points centré sur l'Afrique** où des routes de données partent de Lubumbashi (le réseau, l'ancrage local) ;
- une **carte topographique** en fond (la géographie, le terrain) au lieu d'un noir uni ;
- le contraste **grotesque géante / serif italique / mono technique**.

## 2. Couleurs (variables CSS)

| Variable | Valeur | Rôle |
|---|---|---|
| `--bg` | `#04060B` | Fond, noir bleuté profond |
| `--surface` | `#04060B` | Fond des cartes (même que le fond, séparées par la bordure) |
| `--line` | `#1C2335` | Bordures de cartes et séparateurs |
| `--line-strong` | `#2A3348` | Bordures de boutons secondaires |
| `--text` | `#F2F4F8` | Texte principal |
| `--text-2` | `#A3ACBF` | Texte secondaire (paragraphes) |
| `--text-3` | `#8590A6` | Métadonnées, libellés mono |
| `--accent` | `#3B7BFF` | SEUL bleu : liens, numéros, mots en italique du slogan, globe, bordures au survol |
| `--accent-strong` | `#2E66F5` | Même bleu, un ton plus profond : UNIQUEMENT le fond des boutons pleins (texte blanc) |
| `--copper` | `#E39462` | UNIQUEMENT les lieux : Lubumbashi, Kolwezi |
| `--globe-land` | `#D6E4FF` | Points des continents |
| `--topo` | `#121C33` | Lignes de niveau secondaires |
| `--topo-major` | `#1E2F55` | Une ligne de niveau sur quatre |

Contrastes mesurés sur `--bg` : `--text` 18,4:1, `--text-2` 8,9:1, `--text-3` 6,3:1, `--accent` 5,3:1, `--copper` 8,4:1. Texte blanc sur `--accent-strong` : 4,8:1 (blanc sur `--accent` ne ferait que 3,8:1, insuffisant : ne pas l'utiliser).
Ne jamais utiliser `--accent` en texte de moins de 12 px.

## 3. Typographie

| Usage | Police | Graisse | Taille (desktop → mobile) | Interlignage |
|---|---|---|---|---|
| Nom du hero | Unbounded | 800 | `clamp(64px, 14.6vw, 212px)` | 0.9, lettrage -0.045em, MAJUSCULES |
| Bandeau défilant | Unbounded | 800 | 88px → 48px | 1 |
| Grands titres de section | Unbounded | 800 | `clamp(40px, 6vw, 88px)` | 0.95 |
| Slogan et accents | Instrument Serif | 400 + italique pour les mots accentués | 46px → 32px | 1.04 |
| Texte courant | Space Grotesk | 400 / 500 | 16–18px | 1.55 |
| Détails techniques, libellés, nav | JetBrains Mono | 400 | 11–13px | 1.5, lettrage 0.06em pour les libellés en majuscules |

Charger uniquement ces graisses (via `next/font`, `display: swap`).

## 4. Mise en page

- Largeur max 1440px, marges latérales 56px (desktop), 32px (tablette), 20px (mobile).
- Grille 12 colonnes, gouttière 24px.
- Rayons : 12px (logo), 14px (cartes), 999px (boutons pilules, chips).
- Rythme vertical entre sections : 160px desktop, 96px mobile.
- Fond : la carte topographique couvre le hero (900px de haut). Grain sur toute la page (bruit SVG `feTurbulence`, opacité 0.06, `pointer-events: none`).

## 5. Composants

- **Header** : logo carré « LM » (44px, bordure `--line-strong`, Unbounded 800) + `leon.manko` en mono ; nav mono 13px avec numéros 01–04 en `--accent` ; sélecteur FR/EN en pilule (langue active fond `--text`, texte `--bg`) ; bouton « Parlons-en » (fond `--accent-strong`, texte blanc). Sur mobile : logo + FR/EN + bouton menu (panneau plein écran).
- **Bouton principal** : pilule fond `--text`, texte `--bg`, flèche → ; survol : translateY(-2px).
- **Bouton secondaire** : pilule bordure `--line-strong`, fond `--bg` ; survol : bordure `--accent`.
- **Carte d'info (hero)** : bordure `--line`, rayon 14, padding 12×16, date en mono 11px `--text-3`, titre 15px 500. La carte Rawbank a un petit carré cuivre devant « KOLWEZI ».
- **Focus** : `outline: 2px solid var(--accent); outline-offset: 4px` sur tous les éléments interactifs.

## 6. Sections

### 6.1 Hero (voir la maquette)
- Header, puis bloc nom : « LÉON » au-dessus du globe (z-index 3), « MANKO » sous le globe (z-index 1) pour que le globe passe entre les deux lignes.
- Globe : à droite, ~670px, déborde légèrement du bord droit et vers le haut.
- Sous le nom : slogan en Instrument Serif 46px à gauche (deux lignes, « code » et « réseau » en italique `--accent`) ; à droite, rôle en mono `--accent` + description en `--text-2`, sur un fond `--bg` pour rester lisible au-dessus des points du globe.
- En bas : boutons (Voir les projets / GitHub / LinkedIn), indicateur SCROLL (trait vertical + mot), deux cartes d'info.
- PAS de ligne de coordonnées GPS ni d'heure dans le hero (décision validée).

### 6.2 Bandeau défilant
Software / Networks / AI / Security en Unbounded 800, en alternant plein et contour (`-webkit-text-stroke: 1.5px #34405A`), séparateurs « / » en `--accent`. Défilement infini, accélère légèrement avec la vitesse du scroll (GSAP). Arrêté si reduced-motion. `aria-hidden="true"`.

### 6.3 À propos
- Deux colonnes : à gauche le titre (Unbounded) et le kicker mono ; à droite les paragraphes (18px, `--text-2`, max 62 caractères par ligne) puis la liste des faits (libellé mono `--text-3` / valeur `--text`), séparés par des lignes `--line`.

### 6.4 Expérience
- Une ligne par expérience, séparées par une bordure haute `--line`.
- Gauche : nom de l'organisation en Unbounded très grand (VEXYON ~120px, Rawbank ~72px : la hiérarchie reflète l'importance). Sous VEXYON, « Building Digital Futures » en Instrument Serif italique.
- Droite : période en mono `--accent`, rôle 22px 500, description `--text-2`, lieu en mono avec carré cuivre.

### 6.5 Projets (texte seul pour l'instant)
- Titre de section + note « Captures et démonstrations à venir » en mono `--text-3`.
- Grille 12 colonnes : projets 01 et 02 en grand (6 colonnes chacun), 03 à 06 en 4 / 4 / 4 puis pleine largeur pour le 06 (ou 3 colonnes de 4 + une ligne : à ajuster pour éviter un trou).
- Carte : bordure `--line`, rayon 14, padding 32. Contenu : numéro mono `--accent` + chip de statut (« En cours », « Projet de groupe »…), titre (Space Grotesk 500, 28px ; 36px pour les cartes larges), description `--text-2`, chiffres-clés en Unbounded 40px avec libellé mono, chips de stack en mono, liens « ↗ » soulignés au survol.
- Survol de carte : bordure `--accent`, translateY(-4px), transition 300ms.
- **Emplacement image** : si `image` n'est pas `null`, afficher l'image en haut de la carte (ratio 16:10, `next/image`, chargement différé). Sinon, rien (pas de bloc vide, pas de faux visuel).

### 6.6 Stack
- Titre, puis grille 3 × 2 des groupes (2 × 3 sur tablette, 1 colonne sur mobile).
- Chaque groupe : nom en mono `--text-3` majuscules, puis les technos en chips pilules (bordure `--line-strong`, texte 14px). Pas de barres de progression, pas de pourcentages, pas de logos.

### 6.7 Contact
- Titre en Unbounded géant : « Un stage, une mission ou un projet ? » puis « Écrivez-moi. » en Instrument Serif italique.
- L'e-mail en très grand (lien `mailto:`), souligné au survol.
- Heure locale **en direct** : « Il est 14:32 à Lubumbashi (UTC+2). », calculée avec `Intl.DateTimeFormat` et `timeZone: 'Africa/Lubumbashi'`, mise à jour chaque minute, rendue côté client uniquement (pas d'erreur d'hydratation).
- Boutons : WhatsApp (`https://wa.me/243992229986`), GitHub, LinkedIn.

### 6.8 Footer
Une ligne : © 2026 Léon Manko Mwamba · Lubumbashi, RDC · lien « Haut de page ».

## 7. Le globe (élément signature)

**Données** (script de build `scripts/build-globe-dots.mjs`) :
- Grille de points sur la sphère : pas de 3° en latitude, nombre de points par parallèle = `round(120 × cos(lat))`, une ligne sur deux décalée d'un demi-pas.
- Pour chaque point, `land = d3.geoContains(land110m, [lon, lat])`. Sortie : `[{lat, lon, land}]` en JSON compact (arrondi 2 décimales). Viser < 60 Ko.

**Rendu (three.js)** :
- Projection orthographique, rayon ~240 unités pour un canvas de 600.
- Centre de vue : longitude 24° qui oscille de ±16° (`24 + 16·sin(t·0.18)`), latitude -9° (l'Afrique australe reste visible, Lubumbashi toujours en vue).
- Points des terres : couleur `--globe-land`, taille et opacité selon la profondeur (z) : taille 0.8→2.0, opacité 0.2→0.95. Points des océans : `--accent`, 1 sur 3 seulement, opacité 0.12→0.42. Cacher la face arrière.
- Disque du globe : `--bg` à 62 % d'opacité (les lettres de « MANKO » derrière restent lisibles mais assombries).
- Trois anneaux d'atmosphère : cercles fins en `--accent` à 38 %, 16 %, 7 % d'opacité (rayons +7, +18, +32). PAS de halo flou, PAS de dégradé radial.
- Routes de données : arcs depuis Lubumbashi (-11.66, 27.48) vers Kinshasa (-4.32, 15.31), Johannesburg (-26.20, 28.05), Nairobi (-1.29, 36.82), Paris (48.86, 2.35), Dubaï (25.20, 55.27). Arc élevé (altitude max ~20 % du rayon). Trait de base `--accent` 30 %, plus des « paquets » (tirets 3/14) qui défilent le long de l'arc. Petit point blanc à chaque destination.
- Lubumbashi : point cuivre de 5px + onde qui s'agrandit et s'efface (2,2 s) + trait fin vers le libellé « LUBUMBASHI » en mono 12px cuivre. Kolwezi (-10.71, 25.47) : petit point cuivre, sans libellé.
- Orbite : ellipse inclinée de -20°, trait `--text` à 14 %, un petit satellite carré `--accent` qui la parcourt (plus pâle quand il passe derrière).
- Interaction : la souris incline légèrement le globe (±8°, avec amortissement). Pas d'interaction au toucher.

**Repli et performance** :
- Pas de WebGL, `prefers-reduced-motion`, ou appareil faible (`navigator.hardwareConcurrency <= 4` ET écran < 768px) : afficher une version SVG statique (même rendu, sans animation), générée au build.
- Charger le module 3D après l'affichage du texte (`dynamic import`, `ssr: false`), pause quand le globe sort de l'écran (IntersectionObserver), `devicePixelRatio` plafonné à 2, nettoyage complet (dispose) au démontage.
- Mobile : globe de ~110vw de large, décalé à droite (-30vw), derrière le nom, 50 % de points en moins.

## 8. Carte topographique de fond

Générée au build (`scripts/build-topo.mjs`) en un seul SVG statique `public/data/topo.svg` :
- Champ scalaire = somme de 6 collines gaussiennes + léger bruit sinusoïdal, sur 1440 × 900, échantillonné tous les 12px.
- Lignes de niveau par *marching squares*, 21 niveaux (pas de 0.06). Une ligne sur quatre en `--topo-major` (1.2px), les autres en `--topo` (0.8px).
- `preserveAspectRatio="xMidYMid slice"`, couvre le hero. Fichier cible < 80 Ko (simplifier les chemins si besoin).
- L'algorithme exact de la maquette est dans `design/globe-topo-reference.js` (méthode `build()`).

## 9. Animations (GSAP)

Une seule idée forte à la fois, jamais d'effets empilés :
- Chargement : le nom apparaît lettre par lettre (montée de 40 % + fondu, 0,04 s entre les lettres), puis le slogan ligne par ligne, puis le reste en fondu. Durée totale < 1,6 s.
- Au scroll : chaque section monte de 32px avec un fondu, une seule fois (ScrollTrigger `once: true`).
- Bandeau : vitesse liée à la vitesse du scroll.
- Survols : 200–300ms, courbe `cubic-bezier(.2,.7,.2,1)`.
- `prefers-reduced-motion: reduce` : aucune animation de mouvement, aucun défilement fluide, globe statique.

## 10. Mobile (pensé à part)

- Nom : `clamp(64px, 19vw, 120px)`, « MANKO » peut déborder légèrement à droite.
- Slogan 32px, description dessous (pas de colonne de droite).
- Boutons en pleine largeur, empilés ; cartes d'info en 2 colonnes.
- Cibles tactiles ≥ 44 × 44px.
- Barre d'action fixe en bas d'écran, à portée de pouce, qui apparaît après le hero : « Écrire un e-mail » (fond `--accent-strong`, texte blanc) + « WhatsApp ».

## 11. Performance (budget)

- LCP < 2,5 s en 4G simulée ; CLS < 0,05 ; JS initial < 150 Ko compressé (three.js chargé à part).
- Lighthouse ≥ 90 en Performance, 100 en Accessibilité, Bonnes pratiques et SEO.
- Polices auto-hébergées, `font-display: swap`, uniquement les graisses utilisées.

## 12. SEO

- `title` et `description` depuis `content/*.json` (`meta`), Open Graph et Twitter Card, image OG 1200 × 630 générée (nom + slogan sur fond `--bg`).
- `hreflang` fr / en / x-default, `sitemap.xml`, `robots.txt`.
- Données structurées JSON-LD de type `Person` (nom, poste, `sameAs` : GitHub et LinkedIn).
- Favicon : `assets/favicon.svg` du kit.
