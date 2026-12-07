# Kit Claude Code — Portfolio de Léon Manko Mwamba

Tout ce qu'il faut pour développer le portfolio avec Claude Code.

## Contenu du kit

| Fichier | À quoi il sert |
|---|---|
| `CLAUDE.md` | Les règles du projet. Claude Code le lit automatiquement à chaque session s'il est à la racine du dossier. |
| `PROMPTS.md` | Les 13 prompts à donner à Claude Code, dans l'ordre (00 à 12). |
| `docs/DESIGN.md` | La spécification visuelle complète : couleurs, polices, sections, globe, animations, mobile, performance, SEO. |
| `content/fr.json`, `content/en.json` | Tout le texte du site, en français et en anglais. Pour changer un texte, c'est ici. |
| `design/hero-reference.html` | La maquette validée du hero. Ouvre-la dans un navigateur connecté à internet (pour les polices). |
| `design/globe-topo-reference.js` | Les algorithmes du globe et de la carte topographique de la maquette. |
| `assets/favicon.svg` | L'icône du site (LM). |
| `Cahier-des-charges.pdf` | Le résumé du projet à partager (avec Léon par exemple). |

## Comment démarrer

1. Crée un dossier vide pour le projet, par exemple `portfolio-leon`.
2. Copie **tout le contenu de ce kit** à la racine de ce dossier (`CLAUDE.md` doit être à la racine).
3. Ouvre un terminal dans ce dossier et lance `claude`.
4. Donne le prompt **00** de `PROMPTS.md`, lis sa réponse, puis continue avec 01, 02, etc. Une étape à la fois.
5. Après chaque étape : lance `npm run dev`, regarde le site sur ordinateur ET sur téléphone, puis passe à la suite.

## Prérequis

- Node.js (version LTS récente) et npm.
- Un compte GitHub (Léon en a déjà un : `leonmanko`) et un compte Vercel gratuit pour la mise en ligne.

## Ce qui reste à fournir plus tard

- Captures d'écran des projets (prompt 12 pour les ajouter une par une).
- Photo de Léon (optionnelle).
- CV en PDF (optionnel : un bouton « Télécharger le CV » pourra être ajouté).
- Délai de réponse à afficher dans le contact (« réponse sous 24 h » ?), à confirmer avec Léon avant de l'ajouter.

## Points à vérifier avec Léon avant la mise en ligne

- Le numéro WhatsApp (+243 992 229 986) et l'e-mail (mankoleon25@gmail.com) peuvent-ils être publics ?
- Les descriptions des projets de groupe (modem, GridWorld) indiquent bien que ce sont des travaux d'équipe : c'est volontaire et honnête, à garder.
- Le titre « IT · Software, Networks & AI » est-il aussi celui de son profil LinkedIn et de sa bio GitHub ? L'idéal est d'avoir le même partout.
