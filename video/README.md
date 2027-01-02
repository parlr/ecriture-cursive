# Tutoriel vidéo

Playwright joue un scénario dans la vraie application, et ffmpeg en fait une vidéo de 40 secondes pour les parents.

La vidéo ne se fait jamais toute seule : c'est toi qui lances l'enregistrement, sur GitHub ou sur ton ordinateur.

## Sur GitHub, sans rien installer

1. Ouvre l'onglet [Actions, workflow « Video »](https://github.com/parlr/ecriture-cursive/actions/workflows/video.yml).
2. Touche « Run workflow », choisis la branche et le format, puis confirme.
3. À la fin, télécharge la vidéo et ses sous-titres en bas de la page de l'exécution, sous « Artifacts ». GitHub les garde 30 jours.

La vidéo montre l'application de la branche choisie. Le bouton n'apparaît que si `video.yml` est sur `main`.

## Sur ton ordinateur

Il faut Node 22.18 ou plus, et [ffmpeg](https://ffmpeg.org/) (avec libx264). Depuis la racine du dépôt :

```sh
npm install
npx playwright install chromium
```

### Enregistrer

```sh
npm run video                # la vidéo finale, en quelques minutes
FORMAT=phone npm run video   # la version verticale, pour téléphone
REHEARSAL=1 npm run video    # une répétition rapide : 2 images par seconde
```

Par défaut, le script filme https://parlr.github.io/ecriture-cursive/. Pour filmer ta version locale :

```sh
npm run build && npx vite preview --port 4173       # dans un premier terminal
APP_URL=http://localhost:4173/ npm run video        # dans un second
```

Les fichiers arrivent dans `video/output/`, que Git ignore. Pour un autre dossier : `npm run video -- mon-dossier`.

| Fichier | Usage |
| --- | --- |
| `ecriture-cursive-tutoriel.mp4` | La vidéo, 1920 × 1080, sans son ni sous-titres incrustés |
| `ecriture-cursive-tutoriel-telephone.mp4` | La version verticale, 1080 × 1920 (`FORMAT=phone`) |
| `….fr.srt`, `….en.srt` | Les sous-titres, à ajouter sur YouTube ou dans un lecteur vidéo |
| `….fr.vtt`, `….en.vtt` | Les mêmes sous-titres, pour une balise `<track>` dans une page web |

## Modifier

- `scenario.ts` : l'histoire. Chaque sous-titre est à côté de l'action qu'il décrit, donc il reste synchronisé. Les boutons sont trouvés par leur nom français dans `i18n/fr.json`.
- `letters.ts` : le chemin du doigt, trait par trait. Une lettre absente de ce fichier ne peut pas être tracée.
- `formats.ts` : la taille des vidéos, tablette et téléphone.
- `stage.html` : la tablette ou le téléphone, le doigt, les écrans de titre et de fin. La bande sous l'appareil reste vide pour les sous-titres.
- `camera.ts` : filme image par image avec une horloge contrôlée, donc la vidéo est fluide même sur un ordinateur lent.
