# Écriture cursive

Application web d'entraînement à l'écriture cursive pour enfant (majuscules, minuscules, chiffres).

## État

Version 0.2.0 : l'application fonctionne (entraînement, utilisateurs, configuration, classement, langue).

- Application : `#/` entraînement, `#/reglages`, `#/classement`, `#/nouveautes`, `#/soutenir`, `#/styleguide`.

- `docs/fonts/` : comparatif des polices proposées. Police retenue : **Marelle LIGNES** (licence OFL, https://marelle.forge.apps.education.fr/).
- `#/styleguide` : catalogue vivant des composants (atomes, molécules, organismes) et des écrans dans des cadres de téléphone, avec des données d'exemple en mémoire. Il remplace les maquettes.

## Exigences

- Consigne « Écris un A » (lettre en majuscule) ; modèle en gris clair ; le tracé apparaît en repassant ; à 95 % de ressemblance (réglable de 80 % à 99 %), confettis et caractère suivant.
- Prénom demandé au premier lancement ; plusieurs utilisateurs (choisir, renommer, ajouter) depuis la barre de navigation.
- Barre de navigation : prénom et score de l'utilisateur.
- Langue (français, anglais) au choix, sinon celle du navigateur.
- Configuration : ordre aléatoire ou alphabétique, seuil de réussite minimum, caractères à tracer (majuscules, minuscules, chiffres, liste modifiable), police configurable (fichier ou URL), score.
- Score : tracés réussis du premier coup sur total de caractères. Une lettre passée sans rien dessiner ne compte pas.
- Page classement.

## Développement

```sh
npm install
npm test        # tests unitaires (Vitest, Vue Testing Library)
npm run typecheck  # types (TypeScript, vue-tsc)
npm run dev     # serveur local
```

## Intégration continue

`.github/workflows/ci.yml` vérifie les types et lance les tests à chaque pull request et à chaque push sur `main`.
Si tout passe, le site est construit, puis `.github/workflows/deploy.yml` publie sur GitHub Pages :

- `main` à la racine du site ;
- un aperçu de chaque pull request ouverte, dans `/preview/<numéro>-<branche>/`, par exemple `/preview/39-feat-joined-toggle-buttons/`. Le lien est dans les vérifications de la pull request, à la ligne « Preview », et dans le résumé de l'exécution du workflow Test. Un aperçu garde ses données à part de la vraie app. Il disparaît au déploiement qui suit la fermeture de la pull request. Les forks n'ont pas d'aperçu.

Le comparatif des polices est servi sous `/docs/fonts/`. Le styleguide est servi sous `#/styleguide`.

## Architecture

- `src/domain/` : logique pure et testée (caractères, ordre, similarité du tracé, session, classement, police).
- `src/stores/` : Pinia, sauvegardé dans le `localStorage` de l'appareil (utilisateurs, scores, réglages propres à chaque enfant). Une app peut fournir un autre stockage (`STORAGE`), comme les démos du styleguide.
- `src/components/{atoms,molecules,organisms}/` : design atomique ; chaque composant a son test `*.spec.ts`, écrit avec Vue Testing Library : il cherche ce que l'enfant voit (rôle, nom accessible, texte) et agit avec `user-event`, comme un vrai utilisateur.
- `src/styleguide/` : `DemoScreen` lance un composant dans une app de démo, avec des données en mémoire.
- `i18n/` : messages banana i18n (`fr`, `en`, `qqq` pour les traducteurs).
- `src/assets/fonts/` : Marelle LIGNES (affichage) et Marelle (notation du tracé, mêmes contours sans les lignes). Noto Serif TC, JP et KR réduites à nos jeux de caractères chinois, japonais et coréens (`scripts/build-cjk-fonts.sh`). Le build les embarque toutes dans le code de l'application : elles n'attendent jamais le réseau. Une police personnelle est une ressource distante : l'appareil ne garde que son adresse. Les réglages vérifient qu'elle marche. Si elle ne répond pas en 5 s à l'entraînement, les polices de l'application la remplacent.
- `scripts/` : `build-hanzi.mjs` génère `src/domain/hanzi.ts` (liste d'écriture HSK 3.0, niveau élémentaire, en caractères traditionnels) ; `build-cjk-fonts.sh` génère les polices Noto réduites.

### Notation du tracé

Le modèle et le tracé sont réduits en masques de pixels.
Le rappel mesure la part du modèle couverte par le tracé ; la précision, la part du tracé posée sur le modèle.
Les deux tolèrent un petit décalage : 0,06 em pour les lettres latines, 0,035 em pour le chinois, le japonais et le coréen, qui s'écrivent aussi avec un trait plus fin. Pour le chinois, le japonais et le coréen, le masque est le glyphe Noto Serif épaissi de 0,02 em : ses traits fins rejoignent ainsi le trait régulier du doigt. Ces caractères s'écrivent dans une grille 田, à la place des lignes d'écriture. Le score est leur moyenne harmonique ; 95 % valide le caractère par défaut (réglable de 80 % à 99 %).
Le score est calculé quand l'enfant touche « Vérifier ». Sous le seuil, « Vérifier » est grisé jusqu'au trait suivant.
« Annuler » retire le dernier trait, autant de fois qu'il faut, sans compter un nouvel essai : la paume posée par erreur ne coûte rien. « Effacer », le balai rond dans la zone de dessin, demande un appui long de 1 s et compte un nouvel essai. Un deuxième doigt posé pendant un trait est ignoré.

### Écran tactile

Le zoom est bloqué sur tous les écrans : viewport `user-scalable=no`, `touch-action: pan-x pan-y` sur la page (le défilement reste), `gesturestart` annulé pour Safari. Tirer la page pour la recharger, sélectionner du texte et le menu de l'appui long sont bloqués aussi.
Sur l'écran d'entraînement, un bouton rond en bas à droite de la zone de dessin met toute l'application en plein écran (caché si le navigateur n'a pas l'API Fullscreen, comme Safari sur iPhone). Le tracé suit la lettre quand la zone change de taille.

## Choix techniques

- Vue.js 3 et TypeScript (mode strict), mobile first, TDD et clean code.
- À terme : application native Android/iOS.

## Licences

`src/assets/fonts/Marelle*.woff2` : police Marelle (https://marelle.forge.apps.education.fr/), SIL Open Font License 1.1.

`src/assets/fonts/NotoSerif*-subset.woff2` : Noto Serif TC, JP et KR (https://github.com/google/fonts), SIL Open Font License 1.1.

`src/domain/hanzi.ts` : généré depuis https://github.com/ivankra/hsk30 (licence MIT), d'après la norme officielle GF0025-2021.
