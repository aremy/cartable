# Cartable

Des outils gratuits pour réviser les maths (du CP au CM2) et apprendre l’anglais (du CP à la 6e) en jouant, sur téléphone, tablette et ordinateur. On choisit sa matière en arrivant.

*Free practice tools for children: maths, in French (default) and English (`/en/`), and English for French speakers. English summary at the end.*

## Les maths

| Outil | Ce qu'on y travaille |
|---|---|
| **Tables de multiplication** | De 1 à 10, ou jusqu'à 12 au choix des parents |
| **Additions** | Jusqu’à 10 et 20, compléments à 10 et à 100, doubles, dizaines, centaines, en colonnes, nombres à virgule |
| **Soustractions** | Jusqu’à 10 et 20, dizaines, nombres proches, depuis 100 et 1000, en colonnes avec retenues, nombres à virgule |
| **Divisions** | Divisions qui tombent juste, appuyées sur les tables |
| **Fractions** | Fabriquer, lire, comparer, fractions égales, et un atelier libre pour couper et colorier |

## L’anglais

| Outil | Ce qu’on y travaille |
|---|---|
| **Les mots** | 260 mots en 22 séries, des couleurs aux contraires. D’abord comprendre, puis retrouver le mot anglais |
| **Écouter** | Les mots et les phrases, uniquement à l’oreille, et les mots qui se ressemblent (ship, sheep) |
| **Les phrases** | 111 phrases utiles à comprendre, à reconnaître, puis à construire en remettant les mots en ordre |
| **La grammaire** | 15 points, de `am, is, are` à `-ing`, en phrases à compléter |
| **Écrire** | Des mots de 3 lettres aux mots difficiles, avec des lettres mélangées |
| **En 6e** | Mots, phrases, grammaire (présents, passé, futur, comparaisons) et 60 verbes irréguliers |

Chaque série porte sa classe (`grade`, de 1 pour le CP à 6 pour la 6e). La page `anglais/` en affiche le programme complet pour les parents. Ces jeux s’adressent aux francophones : ils n’existent donc pas dans la version anglaise du site.

La voix est enregistrée et hébergée avec le site : même prononciation sur tous les appareils (voix américaine, vocabulaire et orthographe britanniques), et rien n’est demandé à un service extérieur. Un enregistrement est gardé pour l’usage hors connexion dès sa première écoute. Sans lui, le mot s’affiche par écrit.

## Comment ça marche

Tous les outils fonctionnent de la même façon et partagent les bons points et l’album.

| | |
|---|---|
| **Mission** | 10 questions sans chronomètre. En cas d'erreur : un dessin, une astuce, et la question revient à la fin. |
| **Découvrir** | Chaque calcul avec son dessin et un moyen de retrouver le résultat. |
| **Défi 60 secondes** | Facultatif. Les fractions, « Écouter » et « Écrire » n’en ont pas. Battre son record rapporte 5 bons points. |
| **Mes succès** | La page du joueur : bons points, badges, album et résultats de tous les jeux. Le détail des gommettes (une case par calcul, qui se remplit à mesure qu'il est su) s'ouvre à la demande. |
| **Album** | 10 bons points = 1 image à choisir parmi trois cartes retournées. 36 images à collectionner. |
| **Fiche à imprimer** | 10 à 40 questions, en commençant par ce que l'enfant doit revoir, avec les réponses sur une autre page. |

### Au clavier

| | |
|---|---|
| **Partout** | Entrée lance la mission, valide la réponse et passe à la suite |
| **Calculs** | Les chiffres (sans Maj sur un clavier français), Retour arrière, puis Entrée ou `=` |
| **Calculs en colonnes** | Les chiffres de droite à gauche, comme sur papier, puis Entrée |
| **Anglais** | Le numéro de la réponse ou de l’étiquette ; les lettres pour écrire un mot, puis Entrée |
| **Fractions à fabriquer** | ↑ ↓ pour couper, → ← pour colorier, puis Entrée |
| **Fractions à lire** | 1, 2, 3 ou 4 |
| **Fractions à comparer** | `<`, `=` ou `>` |

### Ce qui fait apprendre

- **Répétition espacée.** Un calcul réussi revient au bout de 1 jour, puis 3, puis 10. Une erreur le fait revenir tout de suite.
- **Moitié moins à apprendre.** 3 × 7 et 7 × 3 sont un seul calcul : 55 au lieu de 100. Même chose pour les additions.
- **Des missions qui s’adaptent.** Quand la série la plus difficile va bien, 3 questions de la suivante se glissent dans la mission, et cette série s’ajoute dès qu’elle va bien aussi. Si c’est dur, 3 questions plus faciles reviennent. La classe (CP à 6e, facultative ; en maths, la 6e part des séries les plus difficiles) ne choisit que le point de départ : l’enfant ne voit jamais de niveau. S’il choisit lui-même ses exercices, le jeu n’y touche plus.
- **Peu de nouveautés à la fois.** Au plus 6 nouveaux calculs par mission quand il y a de quoi réviser.
- **Aucune punition.** On ne perd jamais de bons points, et la mission n'est pas chronométrée.
- **En ligne ou en colonnes.** Dans une mission, toute addition ou soustraction avec un nombre de deux chiffres ou plus peut se poser en colonnes. L'enfant touche un chiffre du haut pour noter une retenue : ces notes ne comptent pas comme réponse. Le choix est gardé d'une mission à l'autre.
- **Dans les deux sens.** Un calcul bien su est parfois demandé à l'envers : 7 × ? = 56, 8 + ? = 15.

Les réglages sont en haut de `assets/js/core/engine.js`.

## Vie privée

La progression reste dans le navigateur (`localStorage`, clé `cartable`) : pas de compte ni de serveur. Le seul service externe est Google Analytics, et seulement après l'accord d'un parent. Les pages interdisent elles-mêmes toute autre connexion (`Content-Security-Policy`).

La progression ne suit donc pas l'enfant d'un appareil à l'autre. Le « Coin des parents » permet d'enregistrer une copie dans un fichier et de la reprendre ailleurs.

Il permet aussi, à tout moment, de remettre un joueur à zéro (son prénom et son animal restent), de le supprimer, ou de tout effacer de ce navigateur. On y arrive aussi par « Qui joue ? », puis « Gérer les joueurs ».

## Mesure d'audience

Google Analytics 4 (`assets/js/core/audience.js`), sur le modèle de `aremy/deputies` et avec le même flux : le chemin `/cartable/` distingue ce site des autres.

- **Avant l'accord d'un parent**, rien n'est chargé ni déposé. La question est posée sur l'accueil, sous les jeux, jamais pendant un jeu. Elle revient après 6 mois et se change dans le « Coin des parents ».
- **Événements** : `page_view`, `mission_completed`, `challenge_completed`, `print_opened`, avec le jeu (`game`). Jamais le prénom, la classe, les réponses ou les scores.
- **Hors de `aremy.github.io`**, les événements restent dans `window.dataLayer` : les essais ne faussent pas les chiffres.
- `ID` vide supprime la mesure et la question.

## Lancer le site chez soi

Aucune dépendance à installer. Avec Python :

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>. Ouvrir directement `index.html` ne suffit pas : les modules JavaScript ont besoin d'un serveur.

Tests (Node 22 ou plus récent, rien à installer) :

```bash
npm test
```

## Mettre en ligne avec GitHub Pages

Dans le dépôt : **Settings**, puis **Pages**, puis **Source** : « GitHub Actions ». C'est à faire une seule fois.

Ensuite, chaque `push` sur `main` lance les tests et, s'ils passent, met à jour <https://aremy.github.io/cartable/> en une à deux minutes. Le déroulement est visible dans l'onglet **Actions**.

Si le dépôt change de nom ou d'adresse, modifier `SITE` dans `scripts/pages.mjs` et lancer `npm run pages`.

## Organisation

```
index.html, tables/, en/...      pages, écrites par scripts/pages.mjs (ne pas les modifier à la main)
assets/js/tools/                 un fichier par outil : quoi apprendre, astuces, dessins, textes
assets/js/english/               contenu des jeux d’anglais (mots, phrases, grammaire) et ce qu’ils partagent
assets/voice/                    voix anglaise, enregistrée par scripts/voice.py
assets/js/core/quiz.js           réponses des jeux d’anglais : choisir, mettre en ordre, écrire
assets/js/core/voice.js          lecture de la voix
assets/js/core/engine.js         choix des questions et répétition espacée, sans affichage
assets/js/core/game.js           écrans de jeu, communs à tous les outils
assets/js/core/success.js        page « Mes succès »
assets/js/core/badges.js         badges et bilan du joueur
assets/js/core/shell.js          joueurs, album, coin des parents, dialogues
assets/js/core/paths.js          adresse et icône de chaque page
assets/js/core/strings.js        textes communs, dans les deux langues
assets/js/core/images.js         images de l'album
assets/js/core/store.js          sauvegarde dans le navigateur
sw.js                            fonctionnement hors connexion
tests/                           tests automatiques
```

### Modifier une page ou ajouter un outil

1. Créer `assets/js/tools/<outil>.js` sur le modèle de `divisions.js`, le plus court. Il exporte `tool` : ses séries de la plus facile à la plus difficile (`order`), celles de départ par classe (`start`), ses questions, ses astuces et ses textes en français et en anglais.
2. Ajouter son adresse et son icône dans `assets/js/core/paths.js`, son nom dans `assets/js/main.js` et ses textes dans la liste `TOOLS` de `scripts/pages.mjs`, puis lancer `npm run pages` pour écrire les pages.
3. Déclarer les nouveaux fichiers dans `sw.js`, changer le numéro de `CACHE`, et ajouter le nouveau dossier à la ligne `cp` de `.github/workflows/test.yml`.
4. Lancer `npm test` : les oublis, les textes manquants et les calculs faux sont signalés.

### Ajouter un mot ou une phrase en anglais

1. Ajouter une ligne dans `assets/js/english/words.js`, `phrases.js` ou `grammar.js`. Un nouveau dessin se déclare aussi dans `sw.js`.
2. Enregistrer la voix avec `scripts/voice.py` (mode d’emploi en haut du fichier) : seuls les sons manquants sont créés.
3. Lancer `npm run pages`, puis `npm test` : un son, un dessin ou une traduction manquante est signalé.

### Ajouter une image à l'album

Un dessin `assets/pictures/<identifiant>.svg`, à déclarer dans `sw.js`, et une ligne dans `assets/js/core/images.js` : identifiant, combien, parties par objet, puis les noms en français et en anglais.

## Police et images

Tout est libre de droits et hébergé avec le site :

- [Lexend](https://www.lexend.com/), dessinée pour faciliter la lecture, sous licence SIL OFL ;
- [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft pour les images, sous licence MIT ;
- [Phosphor](https://phosphoricons.com/) pour les icônes, sous licence MIT ;
- [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), voix de synthèse sous licence Apache 2.0, pour les enregistrements anglais.

Les licences accompagnent les fichiers, dans `assets/`.

## In English

Static site: no build step, no dependency, no server. Serve the folder with `python3 -m http.server 8000` and run the tests with `npm test`. Progress lives in the browser's `localStorage` only and can be saved to a file from the Parents' corner. To publish, set the GitHub Pages source to “GitHub Actions”: every push to `main` is then tested and published. Each tool is one file in `assets/js/tools/`, with its texts in both languages. HTML pages are written by `npm run pages`.
