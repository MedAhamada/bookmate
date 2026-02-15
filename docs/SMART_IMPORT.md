# Import intelligent (smart import)

Le client envoie une requête multipart POST vers l'endpoint `/import/smart`.

Corps attendu (multipart/form-data):
- `isbn` (string)
- `images` (fichiers) : jusqu'à 5 fichiers image (key `images` répété)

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

