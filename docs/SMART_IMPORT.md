# Import intelligent (smart import)

Le client envoie une requête multipart POST vers l'endpoint `/book/smart-import`.

Corps attendu (multipart/form-data):
- `isbn` (string)
- `front_cover_image` (fichier) : image de la couverture avant (optionnel)
- `back_cover_image` (fichier) : image de la quatrième de couverture / arrière (optionnel)

Contraintes côté client :
- Au moins une image (`front_cover_image` ou `back_cover_image`) doit être fournie.

Réponse attendue (JSON):
- Si données trouvées :
  {
    "found": true,
    "title": "...",
    "authors": "Author1, Author2",
    "cover_url": "https://...",
    ...
  }

- Si non trouvé :
  { "found": false }

Codes de status
- 200 : OK (avec JSON)
- 4xx/5xx : erreur

Notes implementation:
- Le client compresse les images avant envoi via `expo-image-manipulator`.
- L'URL base utilisée est `process.env.API_BASE_URL` (vide par défaut en dev); configurez cette variable pour pointer vers le backend.

Exemple rapide (conceptuel) :
- formData.append('isbn', isbn)
- formData.append('front_cover_image', { uri, name, type })
- formData.append('back_cover_image', { uri, name, type })
