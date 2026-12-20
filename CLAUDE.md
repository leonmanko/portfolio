# Portfolio de Léon Manko Mwamba

Site portfolio personnel, bilingue français / anglais, pour Léon Manko Mwamba
(IT · Software, Networks & AI, Lubumbashi, RDC). Hébergement gratuit sur Vercel (offre Hobby).

## Fichiers de référence (à lire avant de coder)

- `docs/DESIGN.md` : le système visuel (idée du câble, couleurs, typographie, fils, animations, mobile).
- `content/fr.json` et `content/en.json` : TOUT le texte du site. Aucune autre source de texte.
- `design/` : archive de la première maquette (globe, fond noir). Ne fait plus référence.

## Règles non négociables

1. **Aucun contenu inventé.** Pas de chiffre, de client, de témoignage, de projet ou de compétence qui ne soit pas dans `content/*.json`. S'il manque une info, laisse un TODO visible dans le code et signale-le.
2. **Parité FR / EN.** Chaque texte existe dans les deux langues. Les clés de `fr.json` et `en.json` doivent rester identiques.
3. **Slogan fixe** : « J'écris le code. Je câble le réseau. » / « I write the code. I wire the network. » Ne pas le reformuler.
4. **Couleurs à rôle unique** (voir DESIGN.md) : les couleurs vives appartiennent aux huit fils (norme T568B). Un fil mène à une entrée ou la désigne, il n'est jamais décoratif. Pas d'autre couleur d'accent.
5. **Interdits visuels** : dégradés violet/bleu, effets de verre (glassmorphism, backdrop-blur), ombres lumineuses (glow), icônes dans des cercles, décor sans signification, textes génériques (« passionné par l'innovation »…).
6. **Accessibilité** : contraste AA minimum (4,5:1 pour le texte normal), focus clavier visible, navigation complète au clavier, `prefers-reduced-motion` respecté partout, attributs `lang` corrects.
7. **Performance** : le site doit rester rapide sur une connexion mobile en RDC. Budget en section « Performance » de DESIGN.md. Pas de 3D ni de bibliothèque d'animation.
8. **Projets sans images pour l'instant** : les projets sont en texte seul. Le champ `image` existe déjà (valeur `null`) : quand une image sera ajoutée, l'entrée doit l'afficher sans modifier le composant.
9. **Coût zéro** : pas de service payant, pas de backend, pas de base de données. Site statique (`output: 'export'`).

## Stack technique

- Next.js (dernière version stable, App Router) + TypeScript strict.
- Styles : CSS Modules. Les couleurs et les tailles viennent de `app/tokens.css`, les règles communes de `app/base.css` et `app/globals.css`.
- Polices : Antonio et Sofia Sans, fichiers locaux dans `app/fonts/` via `next/font/local` (SIL OFL).
- Animations : CSS et `IntersectionObserver` (`components/Reveal.tsx`), rien si reduced-motion.
- i18n : routes `/fr` et `/en` (segment `[locale]`, `generateStaticParams`), dictionnaires = `content/*.json`. `/` redirige vers `/fr`.

## Structure

```
app/         tokens.css, base.css, globals.css, fonts/
app/[locale]/layout.tsx, page.tsx, opengraph-image.tsx
components/  Header, LogoMark, Hero, Legs, About, Experience, Projects, ProjectRun, Stack, Contact, LocalTime, Footer, MobileBar, Reveal
content/     fr.json, en.json
lib/         i18n.ts, wires.ts (ordre des huit fils), section.ts, fonts.ts
scripts/     check-i18n.mjs
public/brand/ les déclinaisons du logo
```

## Commandes

- `npm run dev` : développement
- `npm run build` : build statique (doit passer sans erreur ni warning TypeScript)
- `npm run lint`

## Définition de « terminé » pour chaque étape

- Le build passe, le lint passe, aucune erreur dans la console du navigateur.
- Vérifié en 360, 390, 768, 1024 et 1440 px de large.
- Vérifié au clavier et avec reduced-motion activé.
- Les deux langues affichent le bon texte.
- Résume ce que tu as fait, ce qui reste, et les faiblesses que tu vois. Ne prétends pas que c'est parfait.
