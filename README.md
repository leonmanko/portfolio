# Portfolio — Léon Manko Mwamba

Site personnel bilingue (français / anglais) de Léon Manko Mwamba, IT · Software, Networks & AI, à Lubumbashi (RDC).

« J'écris le code. Je câble le réseau. »

Site 100 % statique : Next.js (export statique), TypeScript, three.js pour le globe, GSAP et Lenis pour les animations. Aucun backend, aucune base de données, hébergement gratuit sur Vercel.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm install` | Installe les dépendances (Node.js 20 ou plus récent). |
| `npm run dev` | Lance le site en local sur http://localhost:3000. |
| `npm run build` | Vérifie la parité FR/EN puis construit le site statique dans `out/`. |
| `npm start` | Sert le dossier `out/` en local, pour tester la version construite. |
| `npm run lint` | Vérifie le code. |
| `npm run data` | Régénère `public/data/topo.svg`, `globe-dots.json` et `globe-fallback.svg`. |

## Où sont les choses

- `content/fr.json`, `content/en.json` : **tout le texte du site**. Pour changer un texte, c'est ici, dans les deux langues. Les deux fichiers doivent garder exactement les mêmes clés : le build échoue sinon.
- `docs/DESIGN.md` : la spécification visuelle (couleurs, polices, sections, globe, animations).
- `CLAUDE.md` : les règles du projet (aucun contenu inventé, couleurs à rôle unique, accessibilité…).
- `components/` : les sections du site. `components/Globe/` : le globe (three.js) et son repli statique.
- `scripts/` : les scripts de génération des données et la vérification FR/EN.

## Ajouter ou modifier un projet

Chaque projet est un objet de `projects.items` dans **les deux** fichiers `content/*.json` :

```json
{
  "id": "mon-projet",
  "num": "07",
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
- La grille s'adapte au nombre de projets, sans trou.

### Ajouter une capture

1. Convertis la capture en WebP, 1600 px de large au maximum.
2. Place-la dans `public/projects/` (par exemple `public/projects/mon-projet.webp`).
3. Remplace `"image": null` par, dans chaque langue :

```json
"image": { "src": "/projects/mon-projet.webp", "alt": "Ce que montre la capture" }
```

La carte affiche l'image en haut, au format 16:10, sans autre modification.

## Mise en ligne

Le site est prévu pour Vercel (offre Hobby, gratuite) : importer le dépôt GitHub sur vercel.com, sans aucun réglage particulier. `vercel.json` redirige `/` vers `/fr`.

L'adresse publique utilisée dans le SEO (sitemap, Open Graph, données structurées) vient de la variable d'environnement `NEXT_PUBLIC_SITE_URL`, par défaut `https://leonmanko.vercel.app`.

## Licences

- Code : © 2026 Léon Manko Mwamba.
- Polices (Unbounded, Instrument Serif, Space Grotesk, JetBrains Mono) : SIL Open Font License, via Google Fonts.
- Fond de carte du globe : Natural Earth (domaine public), via `world-atlas`.
