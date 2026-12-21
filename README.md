# Écriture cursive

Application web d'entraînement à l'écriture cursive pour enfant (majuscules, minuscules, chiffres).

## État

Version 0.2.0 : l'application fonctionne (entraînement, utilisateurs, configuration, classement, langue).

- Application : `#/` entraînement, `#/reglages`, `#/classement`, `#/nouveautes`, `#/styleguide`.

- `docs/fonts/` : comparatif des polices proposées. Police retenue : **Marelle LIGNES** (licence OFL, https://marelle.forge.apps.education.fr/).
- `docs/mockups/` : maquettes mobiles (6 écrans). Ouvrir `docs/mockups/index.html` dans un navigateur.

## Exigences

- Consigne « Écris un A » (lettre en majuscule) ; modèle en gris clair ; le tracé apparaît en repassant ; à 95 % de ressemblance (réglable de 80 % à 99 %), confettis et caractère suivant.
- Prénom demandé au premier lancement ; plusieurs utilisateurs (choisir, renommer, ajouter) depuis la barre de navigation.
- Barre de navigation : prénom et score de l'utilisateur.
- Langue (français, anglais) au choix, sinon celle du navigateur.
- Configuration : ordre aléatoire ou alphabétique, seuil de réussite minimum, caractères à tracer (majuscules, minuscules, chiffres, liste modifiable), police configurable (fichier ou URL), score.
- Score : tracés réussis du premier coup sur total de caractères.
- Page classement.

## Développement

```sh
npm install
npm test        # tests unitaires (Vitest)
npm run dev     # serveur local
```

## Intégration continue

`.github/workflows/ci.yml` lance les tests à chaque pull request et à chaque push sur `main`.
Sur `main`, si les tests passent, le site est construit et déployé sur GitHub Pages.
Les maquettes sont servies sous `/docs/mockups/`.

## Architecture

- `src/domain/` : logique pure et testée (caractères, ordre, similarité du tracé, session, classement, police).
- `src/stores/` : Pinia, sauvegardé dans le `localStorage` de l'appareil (utilisateurs, scores, réglages).
- `src/components/{atoms,molecules,organisms}/` : design atomique ; chaque composant a son test `*.spec.js`.
- `i18n/` : messages banana i18n (`fr`, `en`, `qqq` pour les traducteurs).
- `public/fonts/` : Marelle LIGNES (affichage) et Marelle (notation du tracé, mêmes contours sans les lignes).

### Notation du tracé

Le modèle et le tracé sont réduits en masques de pixels.
Le rappel mesure la part du modèle couverte par le tracé ; la précision, la part du tracé posée sur le modèle.
Les deux tolèrent un petit décalage. Le score est leur moyenne harmonique ; 80 % valide le caractère.
Le score est calculé à chaque lever de doigt. « Effacer » compte un nouvel essai.

## Choix techniques

- Vue.js 3, mobile first, TDD et clean code.
- À terme : application native Android/iOS.

## Licences

`public/fonts/*.woff2` et `docs/mockups/MarelleLIGNES.woff2` : police Marelle (https://marelle.forge.apps.education.fr/), SIL Open Font License 1.1.
