# Éclat — Cartes de vœux

Application web statique conçue par Graciel Mawala. Ce dépôt est privé.

## Lancer le projet

Dans le dossier du projet : `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`.

## Organisation

- `index.html` : interface de création et de réception.
- `style.css` : design responsive et animations.
- `app.js` : cartes, photos, partage et animations.
- `music.js` : catalogue, lecture et import audio.
- `controls.js` : sélecteurs et recherche musicale.
- `music/` : arrangements instrumentaux d’œuvres du domaine public et instrumental original.
- `tools/generate_music.py` : génération des arrangements (Python, NumPy et FFmpeg).

Le site actuel est accessible sur https://eclat-voeux.attentivebike17.chatgpt.site. GitHub Pages exige une offre compatible pour publier depuis un dépôt privé. Si cette option devient disponible, sélectionner la branche main et le dossier racine dans Settings > Pages. Ne pas rendre le dépôt public sans l'accord de son propriétaire.
