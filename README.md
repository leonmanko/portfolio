# Portfolio de Léon Manko Mwamba

Site personnel bilingue (français / anglais) de Léon Manko Mwamba, IT, Software, Networks & AI, à Lubumbashi (RDC).

« J'écris le code. Je câble le réseau. »

Site 100 % statique : Next.js (export statique), TypeScript et CSS Modules. Aucun backend, aucune base de données, hébergement gratuit sur Vercel.

Le fil conducteur est un câble réseau : huit fils pour huit entrées, deux expériences et six projets. Voir `docs/DESIGN.md`.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm install` | Installe les dépendances (Node.js 20 ou plus récent). |
| `npm run dev` | Lance le site en local sur http://localhost:3000. |
| `npm run build` | Vérifie la parité FR/EN puis construit le site statique dans `out/`. |
| `npm start` | Sert le dossier `out/` en local, pour tester la version construite. |
| `npm run lint` | Vérifie le code. |

## Où sont les choses

- `content/fr.json`, `content/en.json` : **tout le texte du site**. Pour changer un texte, c'est ici, dans les deux langues. Les deux fichiers doivent garder exactement les mêmes clés : le build échoue sinon.
- `app/tokens.css` : couleurs, tailles, espacements et largeur des fils.
- `components/` : les sections du site.
- `lib/wires.ts` : l'ordre des huit fils et l'entrée à laquelle chacun mène.
- `public/brand/` : le logo (symbole, horizontal, empilé, pour fond clair et fond sombre) et l'icône d'application.
- `docs/DESIGN.md` : le système visuel expliqué.
- `CLAUDE.md` : les règles du projet (aucun contenu inventé, accessibilité…).
- `scripts/check-i18n.mjs` : la vérification FR/EN, lancée à chaque build.

## Ajouter ou modifier un projet

Chaque projet est un objet de `projects.items` dans **les deux** fichiers `content/*.json` :

```json
{
  "id": "mon-projet",
  "title": "Titre du projet",
  "status": "inProgress",
  "description": "Ce que fait le projet, en une ou deux phrases.",
  "facts": [{ "value": "3", "label": "ce que mesure ce chiffre" }],
  "stack": ["Python", "Django"],
  "links": [{ "label": "Code", "href": "https://github.com/leonmanko/mon-projet" }],
  "image": null
}
```

- `status` : `"inProgress"`, `"academic"`, `"team"` ou `null`.
- `facts`, `links` : peuvent être vides (`[]`).
- L'ordre du fichier est l'ordre des fils. Le câble en a huit : au-delà de huit entrées (expériences comprises), il faut adapter `lib/wires.ts`.

### Ajouter une capture

1. Convertis la capture en WebP, 1600 px de large au maximum.
2. Place-la dans `public/projects/` (par exemple `public/projects/mon-projet.webp`).
3. Remplace `"image": null` par, dans chaque langue :

```json
"image": { "src": "/projects/mon-projet.webp", "alt": "Ce que montre la capture" }
```

L'image s'affiche dans l'entrée du projet, sans autre modification.

## Mise en ligne

Le site est prévu pour Vercel (offre Hobby, gratuite) : importer le dépôt GitHub sur vercel.com, sans aucun réglage particulier. `vercel.json` redirige `/` vers `/fr`.

L'adresse publique utilisée dans le SEO (sitemap, Open Graph, données structurées) vient de la variable d'environnement `NEXT_PUBLIC_SITE_URL`, par défaut `https://leonmanko.vercel.app`.

## Licences

- Code : © 2026 Léon Manko Mwamba.
- Polices Antonio et Sofia Sans : SIL Open Font License. Fichiers et licences dans `app/fonts/`.
