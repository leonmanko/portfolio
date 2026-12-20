# DESIGN.md : portfolio de Léon Manko Mwamba

Référence visuelle : le site lui-même. Les valeurs exactes sont dans `app/tokens.css` ; ce fichier explique à quoi elles servent.
La maquette du dossier `design/` décrit l'ancienne version (globe, fond noir). Elle est gardée comme archive, elle ne fait plus référence.

## 1. L'idée

« J'écris le code. Je câble le réseau. » Le site est un câble réseau.

Un câble Ethernet contient huit fils, dont l'ordre et les couleurs sont fixés par la norme T568B. Le portfolio contient huit entrées : deux expériences et six projets. Chaque entrée a donc son fil.

- **Hero** : les huit fils partent sous le nom. Chacun porte le nom de son entrée et y mène quand on clique.
- **Parcours** : le faisceau descend dans la page. Arrivé devant son entrée, chaque fil quitte le faisceau et passe sous le titre.
- **Stack** : un tableau de répartition sur fond encre. Six fils, six groupes de compétences.
- **Contact** : les quatre paires du câble. Orange : e-mail. Vert : WhatsApp. Bleu : GitHub. Brun : LinkedIn.

Un fil a toujours un rôle : il mène quelque part ou il désigne quelque chose. Pas de fil purement décoratif.

### Si le nombre d'entrées change

L'ordre vient de `lib/wires.ts` : les expériences d'abord, puis les projets. À partir de la neuvième entrée, il n'y a plus de fil libre. Il faut alors choisir quelles entrées sont câblées dans le hero, et adapter `lib/wires.ts`.

## 2. Couleurs

| Variable | Rôle |
| --- | --- |
| `--color-paper` | Fond : le gris clair de la gaine du câble |
| `--color-paper-2` | Fond au survol des boutons secondaires |
| `--color-ink` | Texte principal, bouton principal, fond de la section Stack |
| `--color-ink-2` | Paragraphes |
| `--color-muted` | Libellés, notes, listes de technologies |
| `--color-on-dark`, `--color-on-dark-2` | Texte sur fond encre et sur les fils sombres |
| `--color-rule` | Soulignement des liens au repos |
| `--color-wire-*` | Les cinq couleurs des fils : blanc, orange, vert, bleu, brun |
| `--color-focus` | Anneau de focus |

Les couleurs vives appartiennent aux fils. Elles ne servent ni aux titres, ni aux fonds de section, ni aux décorations.

| Broche | Classe | Fil | Texte posé dessus | Contraste mesuré |
| --- | --- | --- | --- | --- |
| 1 | `.w1` | blanc rayé orange | encre | 17,0:1 |
| 2 | `.w2` | orange | encre | 6,5:1 |
| 3 | `.w3` | blanc rayé vert | encre | 17,0:1 |
| 4 | `.w4` | bleu | clair | 6,6:1 |
| 5 | `.w5` | blanc rayé bleu | encre | 17,0:1 |
| 6 | `.w6` | vert | clair | 5,7:1 |
| 7 | `.w7` | blanc rayé brun | encre | 17,0:1 |
| 8 | `.w8` | brun | clair | 8,4:1 |

Sur le fond clair : texte principal 13,5:1, paragraphes 9,0:1, libellés 6,2:1. Sur le fond encre : 15,7:1 et 10,2:1.

## 3. Typographie

| Usage | Police | Graisse |
| --- | --- | --- |
| Nom, slogan, titres, chiffres | Antonio | 700 |
| Tout le reste | Sofia Sans (variable) | 400 à 600 |

Les deux polices sont sous SIL Open Font License. Les fichiers et les licences sont dans `app/fonts/`, et rien n'est téléchargé chez Google. Les tailles sont les variables `--text-*`. Aucun texte sous 15 px, pas de libellé en capitales espacées, pas d'italique au milieu d'un titre.

`assets/og-fonts/` contient les mêmes polices au format TTF, uniquement pour générer l'image de partage.

## 4. Mise en page

- Largeur maximale de 1440 px, centrée. Marges : 20 px sur téléphone, 32 px sur tablette, 56 px à partir de 1024 px.
- À partir de 1024 px, trois colonnes constantes du hero aux projets : titre de section à gauche (`--rail`), faisceau au milieu (`--bundle`), contenu à droite. Le titre de section reste visible pendant le défilement.
- Sous 1024 px, pas de faisceau vertical. Les fils deviennent des bandes horizontales pleine largeur, d'abord dans le hero, puis sous chaque titre d'entrée.
- `--bleed` amène un fil du bord du contenu au bord de l'écran.

### Géométrie des fils

`--wire` (largeur), `--wire-gap` (écart) et `--stripe` (filet) sont **toujours des pixels entiers**. Avec une valeur fractionnaire, les raccords entre deux sections se décalent d'un pixel. Pour la même raison, `--rail` est arrondi et les tronçons se recouvrent d'un pixel.

## 5. Composants

- **Logo** (`LogoMark`) : un « L » en forme de fil qui tourne, avec le « m » posé dedans. Déclinaisons dans `public/brand/` : symbole, horizontal, empilé, chacun pour fond clair et fond sombre, plus l'icône d'application.
- **Bouton principal** (`.btn`) : fond encre, rayon de 4 px. **Secondaire** (`.btn-quiet`) : bordure encre, sans fond.
- **Lien** (`.link`) : souligné au repos, soulignement plus foncé au survol.
- **En-tête** : se cache en descendant, revient en remontant ou dès qu'un de ses liens reçoit le focus. Le choix de langue garde la section en cours.
- **Menu mobile** : plein écran, focus gardé dans le panneau, fermeture avec Échap.
- **Barre mobile** : « Écrire un e-mail » et « WhatsApp », après le hero.
- **Image de projet** : si `image` n'est pas `null`, elle s'affiche dans l'entrée. Sinon, rien : ni bloc vide, ni faux visuel.

## 6. Animations

Une seule idée : les fils se déroulent.

- Au chargement, les huit fils du hero se déroulent depuis la gauche (800 ms, 35 ms d'écart).
- Au défilement, chaque fil part vers son entrée une seule fois (`Reveal`, `IntersectionObserver`).
- Le texte n'est jamais masqué par une animation.
- Avec `prefers-reduced-motion`, ou sans JavaScript, tout est en place immédiatement.

Pas de bibliothèque d'animation : CSS et quelques lignes de JavaScript suffisent.

## 7. Accessibilité

- Contraste AA partout, focus visible de 3 px, cibles tactiles de 44 px au minimum.
- Les fils décoratifs sont en `aria-hidden` ; ceux du hero sont de vrais liens.
- `lang` correct sur la page et sur le choix de langue.

## 8. Performance

- LCP sous 2,5 s en 4G simulée, CLS sous 0,05.
- Deux fichiers de police, 52 Ko au total. Aucune image ni 3D sur la page.
- Le JavaScript envoyé vient presque entièrement de Next.js et de React.

## 9. SEO

- `title` et `description` depuis `content/*.json`, Open Graph et Twitter Card, image 1200 × 630 générée au build.
- `hreflang` fr / en / x-default, `sitemap.xml`, `robots.txt`.
- Données structurées JSON-LD de type `Person`.

## 10. À ne pas faire

Dégradés violet/bleu, effets de verre, ombres lumineuses, icônes dans des cercles, cartes dans des cartes, étiquettes au-dessus des titres, bandeaux défilants, barres de niveau, logos de technologies, chiffres ou témoignages inventés.
