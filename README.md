# Cartable

Des outils gratuits pour réviser les maths en jouant, en français et en anglais, sur téléphone, tablette et ordinateur.

*Free maths practice tools for children, in French (default) and English (`/en/`). English summary at the end.*

**Premier outil : les tables de multiplication.** Additions, soustractions, divisions et fractions suivront.

## Le jeu des tables

| | |
|---|---|
| **Mission** | 10 questions sans chronomètre. En cas d'erreur : une image, une astuce, et la question revient à la fin. |
| **Découvrir** | Chaque table avec ses rangées de points et un moyen de retrouver le résultat. |
| **Défi 60 secondes** | Facultatif. Battre son record rapporte 5 bons points. |
| **Gommettes** | La grille de multiplication se remplit à mesure que les calculs sont sus. |
| **Album** | 10 bons points = 1 image à choisir parmi trois cartes retournées. 36 images à collectionner. |

### Ce qui fait apprendre

- **Répétition espacée.** Un calcul réussi revient au bout de 1 jour, puis 3, puis 10. Une erreur le fait revenir tout de suite.
- **Moitié moins à apprendre.** 3 × 7 et 7 × 3 sont un seul calcul : 55 au lieu de 100.
- **Peu de nouveautés à la fois.** Au plus 6 nouveaux calculs par mission quand il y a de quoi réviser.
- **Aucune punition.** On ne perd jamais de bons points, et la mission n'est pas chronométrée.
- **Vers la division.** Un calcul bien su est parfois demandé à l'envers : 7 × ? = 56.

Les réglages sont en haut de `assets/js/tables/engine.js`.

## Vie privée

Tout reste dans le navigateur (`localStorage`, clé `cartable`) : pas de compte, de serveur, de cookie, de mesure d'audience ni de ressource externe. Les pages interdisent elles-mêmes toute connexion à un autre site (`Content-Security-Policy`).

La progression ne suit donc pas l'enfant d'un appareil à l'autre. Le « Coin des parents » permet d'enregistrer une copie dans un fichier et de la reprendre ailleurs.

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

1. Dans le dépôt : **Settings**, puis **Pages**.
2. **Source** : « Deploy from a branch ». **Branch** : `main`, dossier `/ (root)`, puis **Save**.
3. Une à deux minutes plus tard, le site est sur <https://aremy.github.io/cartable/>.

Ensuite, chaque `push` sur `main` met le site à jour. Si le dépôt change de nom ou d'adresse, remplacer `https://aremy.github.io/cartable/` dans les quatre pages HTML (liens `canonical` et `alternate`).

## Organisation

```
index.html, en/index.html                    accueils français et anglais
tables/, en/times-tables/                    pages du jeu des tables
assets/js/core/                              commun à tous les outils : sauvegarde, sons, hors connexion
assets/js/tables/engine.js                   règles du jeu, sans affichage
assets/js/tables/app.js                      écrans
assets/js/tables/strings.js                  tous les textes, dans les deux langues
assets/js/tables/images.js                   images de l'album
sw.js                                        fonctionnement hors connexion
tests/                                       tests automatiques
```

### Ajouter un outil

1. Créer ses deux pages en copiant `tables/index.html` et `en/times-tables/index.html`.
2. Créer `assets/js/<outil>/` sur le modèle de `tables/` : règles, textes, écrans.
3. Ajouter ses données au profil dans `assets/js/core/store.js` : `newProfile` et `cleanProfile`, sinon elles sont effacées au rechargement.
4. Déclarer les nouveaux fichiers dans `sw.js` et changer le numéro de `CACHE`. Un test signale les oublis.
5. Remplacer la ligne « En préparation » par un lien sur les deux accueils.

### Ajouter une image à l'album

Une ligne dans `assets/js/tables/images.js` : identifiant, emoji, combien, parties par objet, puis les noms en français et en anglais.

## Polices

[Andika](https://software.sil.org/andika/), dessinée pour les lecteurs débutants, et [Playwrite France Moderne](https://github.com/TypeTogether/Playwrite), l'écriture d'école française. Toutes deux sous licence SIL Open Font License (textes dans `assets/fonts/`).

## In English

Static site: no build step, no dependency, no server. Serve the folder with `python3 -m http.server 8000` and run the tests with `npm test`. Progress lives in the browser's `localStorage` only and can be saved to a file from the Parents' corner. To publish, enable GitHub Pages on the `main` branch, root folder. Texts for both languages are in `assets/js/tables/strings.js`.
