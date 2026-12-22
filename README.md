# Éclat — Cartes de vœux

Application web de cartes personnalisées. Concepteur : Graciel MAWALA.

## Lancer le projet

Dans le dossier du projet : `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`.

## Organisation

- `index.html` : interface de création et de réception.
- `style.css` : design responsive et animations.
- `app.js` : parcours guidé, cartes, photos, partage et animations.
- `music.js` : catalogue, lecture, import audio et sélection d’extraits.
- `controls.js` : sélecteurs et recherche musicale.
- `music/` : arrangements instrumentaux d’œuvres du domaine public et instrumental original.
- `tools/generate_music.py` : génération des arrangements (Python, NumPy et FFmpeg).

## Site en ligne

Adresse GitHub Pages : https://gracielmawala-cell.github.io/eclat/

La publication utilise la branche `main` et le dossier racine (`/`) dans Settings > Pages. Le dépôt est public.
