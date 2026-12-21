# Écriture cursive

Application web d'entraînement à l'écriture cursive pour enfant (majuscules, minuscules, chiffres).

## État

Phase de conception :

- `docs/fonts/` : comparatif des polices proposées. Police retenue : **Marelle LIGNES** (licence OFL, https://marelle.forge.apps.education.fr/).
- `docs/mockups/` : maquettes mobiles (6 écrans). Ouvrir `docs/mockups/index.html` dans un navigateur.

## Exigences

- Modèle en gris clair ; le tracé apparaît en repassant ; à 80 % de ressemblance, on passe au caractère suivant.
- Prénom demandé au premier lancement ; plusieurs utilisateurs (choisir, renommer, ajouter) depuis la barre de navigation.
- Barre de navigation : prénom et score de l'utilisateur.
- Configuration : ordre aléatoire ou alphabétique, caractères à tracer (majuscules, minuscules, chiffres, liste modifiable), police configurable (fichier ou URL), score.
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

## Choix techniques

- Vue.js 3, mobile first, TDD et clean code.
- À terme : application native Android/iOS.

## Licences

`docs/mockups/MarelleLIGNES.woff2` : police Marelle, SIL Open Font License 1.1.
