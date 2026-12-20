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

Le site est statique : il peut être publié chez Vercel, chez Cloudflare Pages, ou chez les deux à la fois. Les deux offres sont gratuites, et chaque envoi sur la branche `main` met le site à jour.

### Vercel

Importer le dépôt GitHub sur vercel.com, sans réglage particulier. `vercel.json` redirige `/` vers `/fr`.

### Cloudflare Pages

Utile parce que les adresses en `.vercel.app` ne répondent pas depuis certaines connexions.

1. Créer un compte gratuit sur https://dash.cloudflare.com, puis ouvrir **Workers & Pages**.
2. Choisir **Create application**. En bas de la page, suivre le lien vers **Pages**, puis **Import an existing Git repository**.
3. Autoriser GitHub pour le dépôt `portfolio` seulement, le sélectionner, puis **Begin setup**.
4. Remplir le formulaire :

| Champ | Valeur |
| --- | --- |
| Project name | `leonmanko` (donne l'adresse `leonmanko.pages.dev`, si le nom est libre) |
| Production branch | `main` |
| Framework preset | Next.js (Static HTML Export) |
| Build command | `npm run build` |
| Build directory | `out` |
| Variable d'environnement | `NEXT_PUBLIC_SITE_URL` = `https://leonmanko.pages.dev` |

5. Cliquer sur **Save and Deploy**.

Si Cloudflare attribue une autre adresse, corriger `NEXT_PUBLIC_SITE_URL` puis relancer le déploiement.

Les réglages sont dans `public/_redirects` (redirections), `public/_headers` (types de fichiers et cache) et `.node-version` (version de Node.js). Une redirection ajoutée dans `vercel.json` doit l'être aussi dans `public/_redirects`.

### Adresse publique

L'adresse utilisée pour le référencement et l'aperçu des liens partagés vient de la variable `NEXT_PUBLIC_SITE_URL`, par défaut `https://leonmanko.vercel.app`. Si le site est publié aux deux endroits, donner la même valeur aux deux : les moteurs de recherche sauront quelle adresse est la principale.

## Licences

- Code : © 2026 Léon Manko Mwamba.
- Polices Antonio et Sofia Sans : SIL Open Font License. Fichiers et licences dans `app/fonts/`.
