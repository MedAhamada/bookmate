# API REST NestJS — Bookmate

Documentation complète de tous les endpoints nécessaires pour remplacer l'API Supabase par une API REST NestJS.

---

## Sommaire

- [Conventions générales](#conventions-générales)
- [Authentification](#authentification)
- [Livres (Books)](#livres-books)
- [Emprunteurs (Borrowers)](#emprunteurs-borrowers)
- [Prêts (Loans)](#prêts-loans)
- [Emprunts personnels (Borrowings)](#emprunts-personnels-borrowings)
- [Demandes de prêt (Loan Requests)](#demandes-de-prêt-loan-requests)
- [Profil (Profile)](#profil-profile)
- [Fichiers / Upload (Files)](#fichiers--upload-files)
- [Codes d'erreur communs](#codes-derreur-communs)

---

## Conventions générales

### URL de base

```
https://api.bookmate.app/v1
```

### Authentification

Toutes les routes (sauf `/auth/login` et `/auth/register`) requièrent un JWT Bearer token dans l'en-tête HTTP :

```
Authorization: Bearer <jwt_token>
```

Le JWT est émis par NestJS lors de la connexion et doit être stocké côté client (ex: Expo Secure Store).

### Format des réponses

Toutes les réponses sont au format JSON.

**Réponse de succès :**
```json
{
  "data": { ... },
  "error": null
}
```

**Réponse d'erreur :**
```json
{
  "data": null,
  "error": {
    "status": 400,
    "message": "Description de l'erreur",
    "code": "ERROR_CODE"
  }
}
```

### Types communs

```typescript
type BookStatus     = 'available' | 'borrowed'
type LoanStatus     = 'active' | 'returned' | 'overdue'
type BorrowingStatus = 'active' | 'returned'
type LoanRequestStatus = 'pending' | 'accepted' | 'rejected'
type BookLanguage   = 'fr' | 'en' | 'ar'
type BookCondition  = 'new' | 'very_good' | 'good' | 'poor'
```

---

## Authentification

### POST `/auth/register`

Créer un nouveau compte utilisateur. Un profil est automatiquement créé avec un `secret_code` unique.

**Request Body :**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss123"
}
```

**Response `201` :**
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "created_at": "2026-02-23T10:00:00.000Z"
    },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "dGhpc2lzYXJlZnJlc2h0b2tlbg..."
  },
  "error": null
}
```

**Erreurs :**
- `400` — Email déjà utilisé ou mot de passe trop faible
- `422` — Données invalides

---

### POST `/auth/login`

Authentifier un utilisateur existant.

**Request Body :**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss123"
}
```

**Response `200` :**
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com"
    },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "dGhpc2lzYXJlZnJlc2h0b2tlbg..."
  },
  "error": null
}
```

**Erreurs :**
- `401` — Identifiants incorrects
- `422` — Données invalides

---

### POST `/auth/logout`

Invalider la session de l'utilisateur courant.

**Headers :** `Authorization: Bearer <token>`

**Request Body :** _(vide)_

**Response `200` :**
```json
{
  "data": { "message": "Logged out successfully" },
  "error": null
}
```

---

### POST `/auth/refresh`

Obtenir un nouveau `access_token` à partir du `refresh_token`.

**Request Body :**
```json
{
  "refresh_token": "dGhpc2lzYXJlZnJlc2h0b2tlbg..."
}
```

**Response `200` :**
```json
{
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "bmV3cmVmcmVzaHRva2Vu..."
  },
  "error": null
}
```

**Erreurs :**
- `401` — Refresh token invalide ou expiré

---

## Livres (Books)

### GET `/books`

Récupérer tous les livres de l'utilisateur connecté, triés par date d'ajout décroissante.

**Query params (optionnels) :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `status` | `string` | Filtrer par statut (`available`, `borrowed`) |

**Response `200` :**
```json
{
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "title": "Le Petit Prince",
      "authors": "Antoine de Saint-Exupéry",
      "isbn": "9782070612758",
      "genre": "Fiction",
      "cover_image_url": "https://...",
      "description": "Un conte poétique...",
      "status": "available",
      "language": "fr",
      "condition": "good",
      "copies": 1,
      "added_date": "2026-02-23T10:00:00.000Z",
      "created_at": "2026-02-23T10:00:00.000Z",
      "updated_at": "2026-02-23T10:00:00.000Z"
    }
  ],
  "error": null
}
```

---

### GET `/books/available`

Récupérer uniquement les livres disponibles (status = `available`) de l'utilisateur connecté.

**Response `200` :** _(même format que `GET /books`)_

---

### GET `/books/:id`

Récupérer les détails d'un livre spécifique.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant du livre |

**Response `200` :**
```json
{
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "title": "Le Petit Prince",
    "authors": "Antoine de Saint-Exupéry",
    "isbn": "9782070612758",
    "genre": "Fiction",
    "cover_image_url": "https://...",
    "description": "Un conte poétique...",
    "status": "available",
    "language": "fr",
    "condition": "good",
    "copies": 1,
    "added_date": "2026-02-23T10:00:00.000Z",
    "created_at": "2026-02-23T10:00:00.000Z",
    "updated_at": "2026-02-23T10:00:00.000Z"
  },
  "error": null
}
```

**Erreurs :**
- `404` — Livre introuvable ou n'appartient pas à l'utilisateur

---

### POST `/books`

Créer un nouveau livre dans la bibliothèque.

**Request Body :**
```json
{
  "title": "Le Petit Prince",
  "authors": "Antoine de Saint-Exupéry",
  "isbn": "9782070612758",
  "genre": "Fiction",
  "cover_image_url": "https://...",
  "description": "Un conte poétique...",
  "language": "fr",
  "condition": "good",
  "copies": 1
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `title` | `string` | ✅ | Titre du livre |
| `authors` | `string` | ✅ | Auteur(s) |
| `isbn` | `string` | ❌ | Code ISBN |
| `genre` | `string` | ❌ | Genre littéraire |
| `cover_image_url` | `string` | ❌ | URL de la couverture |
| `description` | `string` | ❌ | Résumé / description |
| `language` | `BookLanguage` | ❌ | Langue (`fr`, `en`, `ar`) |
| `condition` | `BookCondition` | ❌ | État du livre |
| `copies` | `number` | ❌ | Nombre d'exemplaires (défaut : 1) |

**Response `201` :**
```json
{
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "title": "Le Petit Prince",
    "authors": "Antoine de Saint-Exupéry",
    "status": "available",
    "copies": 1,
    "added_date": "2026-02-23T10:00:00.000Z",
    "created_at": "2026-02-23T10:00:00.000Z",
    "updated_at": "2026-02-23T10:00:00.000Z"
  },
  "error": null
}
```

---

### PATCH `/books/:id`

Mettre à jour partiellement un livre existant.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant du livre |

**Request Body :** _(tous les champs sont optionnels, accepte `null` pour effacer un champ)_
```json
{
  "title": "Le Petit Prince (édition illustrée)",
  "cover_image_url": "https://...",
  "status": "available",
  "condition": "very_good",
  "copies": 2
}
```

**Response `200` :**
```json
{
  "data": {
    "id": "uuid",
    "title": "Le Petit Prince (édition illustrée)",
    "updated_at": "2026-02-23T12:00:00.000Z"
  },
  "error": null
}
```

**Erreurs :**
- `404` — Livre introuvable ou n'appartient pas à l'utilisateur

---

### DELETE `/books/:id`

Supprimer un livre de la bibliothèque.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant du livre |

**Response `200` :**
```json
{
  "data": { "message": "Book deleted successfully" },
  "error": null
}
```

**Erreurs :**
- `404` — Livre introuvable ou n'appartient pas à l'utilisateur
- `409` — Impossible de supprimer un livre avec des prêts actifs

---

### GET `/books/isbn/:isbn`

Rechercher les informations d'un livre via son ISBN (proxy vers Google Books / Open Library).

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `isbn` | `string` | Code ISBN-10 ou ISBN-13 |

**Response `200` :**
```json
{
  "data": {
    "title": "Le Petit Prince",
    "authors": "Antoine de Saint-Exupéry",
    "description": "Un conte philosophique...",
    "cover": "https://books.google.com/...",
    "genre": "Fiction",
    "language": "fr",
    "publisher": "Gallimard",
    "publishedDate": "1943",
    "pageCount": 96,
    "source": "google"
  },
  "error": null
}
```

**Erreurs :**
- `404` — Aucun livre trouvé pour cet ISBN

---

### POST `/books/smart-import`

Import intelligent d'un livre via ISBN et photos de couverture (OCR). Endpoint multipart/form-data.

**Request Body :** `multipart/form-data`
| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `isbn` | `string` | ✅ | Code ISBN |
| `front_cover_image` | `file` | ❌ | Photo de la couverture avant (jpeg/png) |
| `back_cover_image` | `file` | ❌ | Photo de la couverture arrière (jpeg/png) |

**Response `200` :**
```json
{
  "data": {
    "found": true,
    "result": {
      "title": "Le Petit Prince",
      "authors": "Antoine de Saint-Exupéry",
      "description": "Un conte...",
      "genre": "Fiction",
      "price": "8.50",
      "language": "fr",
      "front_cover_image": "https://...",
      "back_cover_image": "https://..."
    }
  },
  "error": null
}
```

**Response `200` (non trouvé) :**
```json
{
  "data": {
    "found": false,
    "error": {
      "status": 404,
      "statusText": "Not Found",
      "message": "Book not found in OCR results"
    }
  },
  "error": null
}
```

---

## Emprunteurs (Borrowers)

### GET `/borrowers`

Récupérer tous les emprunteurs de l'utilisateur connecté, triés par nom.

**Response `200` :**
```json
{
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "name": "Marie Dupont",
      "email": "marie@example.com",
      "phone": "+33612345678",
      "created_at": "2026-02-23T10:00:00.000Z"
    }
  ],
  "error": null
}
```

---

### POST `/borrowers`

Créer un nouvel emprunteur.

**Request Body :**
```json
{
  "name": "Marie Dupont",
  "email": "marie@example.com",
  "phone": "+33612345678"
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `name` | `string` | ✅ | Nom complet de l'emprunteur |
| `email` | `string` | ❌ | Email de l'emprunteur |
| `phone` | `string` | ❌ | Téléphone de l'emprunteur |

**Response `201` :**
```json
{
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "name": "Marie Dupont",
    "email": "marie@example.com",
    "phone": "+33612345678",
    "created_at": "2026-02-23T10:00:00.000Z"
  },
  "error": null
}
```

---

## Prêts (Loans)

### GET `/loans`

Récupérer tous les prêts de l'utilisateur connecté, triés par date de prêt décroissante.

**Response `200` :**
```json
{
  "data": [
    {
      "id": "uuid",
      "book_id": "uuid",
      "borrower_id": "uuid",
      "user_id": "uuid",
      "loan_date": "2026-02-01T10:00:00.000Z",
      "expected_return_date": "2026-03-01",
      "actual_return_date": null,
      "status": "active",
      "notes": "Livre en bon état",
      "created_at": "2026-02-01T10:00:00.000Z",
      "updated_at": "2026-02-01T10:00:00.000Z"
    }
  ],
  "error": null
}
```

---

### GET `/loans/with-details`

Récupérer tous les prêts avec les détails du livre et de l'emprunteur associés.

**Response `200` :**
```json
{
  "data": [
    {
      "id": "uuid",
      "book_id": "uuid",
      "borrower_id": "uuid",
      "user_id": "uuid",
      "loan_date": "2026-02-01T10:00:00.000Z",
      "expected_return_date": "2026-03-01",
      "actual_return_date": null,
      "status": "active",
      "notes": "Livre en bon état",
      "created_at": "2026-02-01T10:00:00.000Z",
      "updated_at": "2026-02-01T10:00:00.000Z",
      "book": {
        "id": "uuid",
        "title": "Le Petit Prince",
        "authors": "Antoine de Saint-Exupéry",
        "cover_image_url": "https://...",
        "status": "borrowed"
      },
      "borrower": {
        "id": "uuid",
        "name": "Marie Dupont",
        "email": "marie@example.com",
        "phone": "+33612345678"
      }
    }
  ],
  "error": null
}
```

---

### POST `/loans`

Créer un nouveau prêt **et** mettre à jour le statut du livre en fonction du nombre d'exemplaires actifs.

> ⚠️ Cette route encapsule la logique `createLoanWithBookUpdate` : elle crée le prêt, recompte les prêts actifs du livre et met à jour son statut (`available` ou `borrowed`) automatiquement.

**Request Body :**
```json
{
  "book_id": "uuid",
  "borrower_id": "uuid",
  "loan_date": "2026-02-23T10:00:00.000Z",
  "expected_return_date": "2026-03-23",
  "notes": "Livre en bon état",
  "status": "active"
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `book_id` | `uuid` | ✅ | Identifiant du livre |
| `borrower_id` | `uuid` | ✅ | Identifiant de l'emprunteur |
| `loan_date` | `string` (ISO 8601) | ✅ | Date du prêt |
| `expected_return_date` | `string` (YYYY-MM-DD) | ✅ | Date de retour prévue |
| `notes` | `string` | ❌ | Notes libres |
| `status` | `LoanStatus` | ❌ | Statut (défaut : `active`) |

**Response `201` :**
```json
{
  "data": {
    "id": "uuid",
    "book_id": "uuid",
    "borrower_id": "uuid",
    "user_id": "uuid",
    "loan_date": "2026-02-23T10:00:00.000Z",
    "expected_return_date": "2026-03-23",
    "actual_return_date": null,
    "status": "active",
    "notes": "Livre en bon état",
    "created_at": "2026-02-23T10:00:00.000Z",
    "updated_at": "2026-02-23T10:00:00.000Z"
  },
  "error": null
}
```

**Erreurs :**
- `404` — Livre ou emprunteur introuvable

---

### PATCH `/loans/:id`

Mettre à jour un prêt existant.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant du prêt |

**Request Body :** _(tous les champs sont optionnels)_
```json
{
  "status": "overdue",
  "notes": "En retard",
  "expected_return_date": "2026-04-01"
}
```

**Response `200` :**
```json
{
  "data": {
    "id": "uuid",
    "status": "overdue",
    "updated_at": "2026-02-23T12:00:00.000Z"
  },
  "error": null
}
```

---

### POST `/loans/:id/return`

Marquer un prêt comme retourné **et** mettre à jour le statut du livre automatiquement.

> ⚠️ Cette route encapsule la logique `returnLoanWithBookUpdate` : elle marque le prêt `returned`, pose `actual_return_date = now()`, recompte les prêts actifs restants et met à jour le statut du livre.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant du prêt |

**Request Body :** _(vide)_

**Response `200` :**
```json
{
  "data": {
    "id": "uuid",
    "status": "returned",
    "actual_return_date": "2026-02-23T12:00:00.000Z",
    "updated_at": "2026-02-23T12:00:00.000Z"
  },
  "error": null
}
```

**Erreurs :**
- `404` — Prêt introuvable
- `409` — Prêt déjà retourné

---

### DELETE `/loans/:id`

Supprimer un prêt.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant du prêt |

**Response `200` :**
```json
{
  "data": { "message": "Loan deleted successfully" },
  "error": null
}
```

---

## Emprunts personnels (Borrowings)

> Les "borrowings" représentent les livres que l'utilisateur a **lui-même emprunté** à quelqu'un d'autre (hors-app, saisie libre).

### GET `/borrowings`

Récupérer tous les emprunts personnels de l'utilisateur, triés par date d'emprunt décroissante.

**Response `200` :**
```json
{
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "book_title": "Dune",
      "book_author": "Frank Herbert",
      "lender_name": "Pierre Martin",
      "borrow_date": "2026-01-15T10:00:00.000Z",
      "expected_return_date": "2026-03-15",
      "actual_return_date": null,
      "status": "active",
      "notes": null,
      "created_at": "2026-01-15T10:00:00.000Z",
      "updated_at": "2026-01-15T10:00:00.000Z"
    }
  ],
  "error": null
}
```

---

### POST `/borrowings`

Enregistrer un nouvel emprunt personnel.

**Request Body :**
```json
{
  "book_title": "Dune",
  "book_author": "Frank Herbert",
  "lender_name": "Pierre Martin",
  "borrow_date": "2026-01-15T10:00:00.000Z",
  "expected_return_date": "2026-03-15",
  "notes": "À rendre avant les vacances"
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `book_title` | `string` | ✅ | Titre du livre emprunté |
| `book_author` | `string` | ❌ | Auteur du livre |
| `lender_name` | `string` | ✅ | Nom de la personne prêteuse |
| `borrow_date` | `string` (ISO 8601) | ✅ | Date de l'emprunt |
| `expected_return_date` | `string` (YYYY-MM-DD) | ✅ | Date de retour prévue |
| `notes` | `string` | ❌ | Notes libres |

**Response `201` :**
```json
{
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "book_title": "Dune",
    "book_author": "Frank Herbert",
    "lender_name": "Pierre Martin",
    "borrow_date": "2026-01-15T10:00:00.000Z",
    "expected_return_date": "2026-03-15",
    "actual_return_date": null,
    "status": "active",
    "notes": "À rendre avant les vacances",
    "created_at": "2026-01-15T10:00:00.000Z",
    "updated_at": "2026-01-15T10:00:00.000Z"
  },
  "error": null
}
```

---

### POST `/borrowings/:id/return`

Marquer un emprunt personnel comme retourné (`actual_return_date = now()`).

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant de l'emprunt |

**Request Body :** _(vide)_

**Response `200` :**
```json
{
  "data": {
    "id": "uuid",
    "status": "returned",
    "actual_return_date": "2026-02-23T12:00:00.000Z",
    "updated_at": "2026-02-23T12:00:00.000Z"
  },
  "error": null
}
```

---

### DELETE `/borrowings/:id`

Supprimer un emprunt personnel.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant de l'emprunt |

**Response `200` :**
```json
{
  "data": { "message": "Borrowing deleted successfully" },
  "error": null
}
```

---

## Demandes de prêt (Loan Requests)

> Les demandes de prêt permettent à un utilisateur de demander à emprunter un livre appartenant à un autre utilisateur, identifié par son `secret_code`.

### GET `/loan-requests/received`

Récupérer les demandes de prêt reçues par l'utilisateur (en tant que propriétaire du livre), triées par date de création décroissante. Inclut les détails du livre et le profil du demandeur.

**Response `200` :**
```json
{
  "data": [
    {
      "id": "uuid",
      "requester_id": "uuid",
      "owner_id": "uuid",
      "book_id": "uuid",
      "status": "pending",
      "message": "Bonjour, pourrais-je emprunter ce livre ?",
      "created_at": "2026-02-20T10:00:00.000Z",
      "updated_at": "2026-02-20T10:00:00.000Z",
      "book": {
        "id": "uuid",
        "title": "Le Petit Prince",
        "authors": "Antoine de Saint-Exupéry",
        "cover_image_url": "https://..."
      },
      "requester_profile": {
        "user_id": "uuid",
        "first_name": "Alice",
        "last_name": "Dupont",
        "avatar_url": "https://...",
        "karma_score": 42,
        "secret_code": "ALICE42",
        "created_at": "2026-01-01T00:00:00.000Z"
      }
    }
  ],
  "error": null
}
```

---

### GET `/loan-requests/sent`

Récupérer les demandes de prêt envoyées par l'utilisateur connecté.

**Response `200` :**
```json
{
  "data": [
    {
      "id": "uuid",
      "requester_id": "uuid",
      "owner_id": "uuid",
      "book_id": "uuid",
      "status": "pending",
      "message": "Bonjour...",
      "created_at": "2026-02-20T10:00:00.000Z",
      "updated_at": "2026-02-20T10:00:00.000Z",
      "book": {
        "id": "uuid",
        "title": "Le Petit Prince",
        "authors": "Antoine de Saint-Exupéry",
        "cover_image_url": "https://..."
      }
    }
  ],
  "error": null
}
```

---

### GET `/loan-requests/received/pending-count`

Obtenir le nombre de demandes de prêt en attente reçues par l'utilisateur (utilisé pour le badge de notification).

**Response `200` :**
```json
{
  "data": {
    "count": 3
  },
  "error": null
}
```

---

### POST `/loan-requests`

Créer une nouvelle demande de prêt.

**Request Body :**
```json
{
  "owner_id": "uuid",
  "book_id": "uuid",
  "message": "Bonjour, pourrais-je emprunter ce livre ?"
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `owner_id` | `uuid` | ✅ | Identifiant du propriétaire du livre |
| `book_id` | `uuid` | ✅ | Identifiant du livre demandé |
| `message` | `string` | ❌ | Message accompagnant la demande |

**Response `201` :**
```json
{
  "data": {
    "id": "uuid",
    "requester_id": "uuid",
    "owner_id": "uuid",
    "book_id": "uuid",
    "status": "pending",
    "message": "Bonjour...",
    "created_at": "2026-02-23T10:00:00.000Z",
    "updated_at": "2026-02-23T10:00:00.000Z"
  },
  "error": null
}
```

**Erreurs :**
- `409` — Une demande en attente existe déjà pour ce livre de cet utilisateur
- `400` — Impossible de faire une demande sur son propre livre

---

### POST `/loan-requests/:id/accept`

Accepter une demande de prêt reçue. Cette opération :
1. Met le statut de la demande à `accepted`
2. Crée automatiquement un `Borrower` à partir du profil du demandeur
3. Crée automatiquement un `Loan` avec 14 jours de délai par défaut via `createLoanWithBookUpdate`

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant de la demande |

**Request Body :** _(vide)_

**Response `200` :**
```json
{
  "data": {
    "id": "uuid",
    "status": "accepted",
    "updated_at": "2026-02-23T12:00:00.000Z",
    "created_loan": {
      "id": "uuid",
      "book_id": "uuid",
      "borrower_id": "uuid",
      "status": "active",
      "loan_date": "2026-02-23T12:00:00.000Z",
      "expected_return_date": "2026-03-09"
    }
  },
  "error": null
}
```

**Erreurs :**
- `404` — Demande introuvable
- `403` — L'utilisateur n'est pas le propriétaire du livre
- `409` — Demande déjà traitée

---

### POST `/loan-requests/:id/reject`

Rejeter une demande de prêt reçue.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | `uuid` | Identifiant de la demande |

**Request Body :** _(vide)_

**Response `200` :**
```json
{
  "data": {
    "id": "uuid",
    "status": "rejected",
    "updated_at": "2026-02-23T12:00:00.000Z"
  },
  "error": null
}
```

---

### GET `/loan-requests/search`

Rechercher un utilisateur et ses livres disponibles via son `secret_code`. Combine les deux fonctions RPC Supabase (`find_profile_by_secret_code` + `find_books_by_secret_code`).

**Query params :**
| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `secret_code` | `string` | ✅ | Code secret de l'utilisateur (insensible à la casse) |

**Response `200` :**
```json
{
  "data": {
    "profile": {
      "user_id": "uuid",
      "first_name": "Alice",
      "last_name": "Dupont",
      "avatar_url": "https://..."
    },
    "books": [
      {
        "id": "uuid",
        "title": "Le Petit Prince",
        "authors": "Antoine de Saint-Exupéry",
        "cover_image_url": "https://...",
        "genre": "Fiction",
        "status": "available"
      }
    ]
  },
  "error": null
}
```

**Erreurs :**
- `404` — Aucun utilisateur trouvé avec ce code secret

---

## Profil (Profile)

### GET `/profile`

Récupérer le profil de l'utilisateur connecté.

**Response `200` :**
```json
{
  "data": {
    "user_id": "uuid",
    "secret_code": "ALICE42",
    "first_name": "Alice",
    "last_name": "Dupont",
    "avatar_url": "https://...",
    "karma_score": 42,
    "created_at": "2026-01-01T00:00:00.000Z"
  },
  "error": null
}
```

---

### PATCH `/profile`

Mettre à jour le profil de l'utilisateur connecté.

**Request Body :** _(tous les champs sont optionnels, accepte `null` pour effacer)_
```json
{
  "first_name": "Alice",
  "last_name": "Martin",
  "avatar_url": "https://..."
}
```

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `first_name` | `string \| null` | ❌ | Prénom |
| `last_name` | `string \| null` | ❌ | Nom de famille |
| `avatar_url` | `string \| null` | ❌ | URL de l'avatar |

**Response `200` :**
```json
{
  "data": {
    "user_id": "uuid",
    "secret_code": "ALICE42",
    "first_name": "Alice",
    "last_name": "Martin",
    "avatar_url": "https://...",
    "karma_score": 42,
    "created_at": "2026-01-01T00:00:00.000Z"
  },
  "error": null
}
```

---

### GET `/profile/stats`

Récupérer les statistiques de l'utilisateur connecté.

**Response `200` :**
```json
{
  "data": {
    "booksCount": 42,
    "activeLoansCount": 5,
    "borrowersCount": 12
  },
  "error": null
}
```

---

## Fichiers / Upload (Files)

### POST `/files/upload/book-cover/:bookId`

Uploader une photo de couverture pour un livre. Retourne l'URL signée valable 1 an.

**Path params :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `bookId` | `uuid` | Identifiant du livre |

**Request Body :** `multipart/form-data`
| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `file` | `file` | ✅ | Image (jpeg, png, webp) |

**Response `201` :**
```json
{
  "data": {
    "url": "https://storage.bookmate.app/covers/userId/bookId/cover-xxx.jpg"
  },
  "error": null
}
```

---

### POST `/files/upload/avatar`

Uploader un avatar pour l'utilisateur connecté. Retourne l'URL signée.

**Request Body :** `multipart/form-data`
| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `file` | `file` | ✅ | Image carrée (jpeg, png, webp) |

**Response `201` :**
```json
{
  "data": {
    "url": "https://storage.bookmate.app/avatars/userId/avatar-xxx.jpg"
  },
  "error": null
}
```

---

### DELETE `/files`

Supprimer un fichier du stockage (ex: ancien avatar).

**Request Body :**
```json
{
  "file_path": "avatars/userId/avatar-xxx.jpg"
}
```

**Response `200` :**
```json
{
  "data": { "message": "File deleted successfully" },
  "error": null
}
```

---

## Codes d'erreur communs

| Code HTTP | Signification | Description |
|-----------|---------------|-------------|
| `200` | OK | Requête réussie |
| `201` | Created | Ressource créée avec succès |
| `400` | Bad Request | Données de la requête invalides |
| `401` | Unauthorized | Token JWT manquant ou expiré |
| `403` | Forbidden | Action non autorisée pour cet utilisateur |
| `404` | Not Found | Ressource introuvable |
| `409` | Conflict | Conflit de données (doublon, état incompatible) |
| `422` | Unprocessable Entity | Validation des données échouée |
| `500` | Internal Server Error | Erreur serveur inattendue |

---

## Récapitulatif des endpoints

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/auth/register` | Inscription |
| `POST` | `/auth/login` | Connexion |
| `POST` | `/auth/logout` | Déconnexion |
| `POST` | `/auth/refresh` | Rafraîchir le token |
| `GET` | `/books` | Lister les livres |
| `GET` | `/books/available` | Livres disponibles |
| `GET` | `/books/:id` | Détail d'un livre |
| `POST` | `/books` | Créer un livre |
| `PATCH` | `/books/:id` | Modifier un livre |
| `DELETE` | `/books/:id` | Supprimer un livre |
| `GET` | `/books/isbn/:isbn` | Recherche par ISBN |
| `POST` | `/books/smart-import` | Import intelligent (OCR) |
| `GET` | `/borrowers` | Lister les emprunteurs |
| `POST` | `/borrowers` | Créer un emprunteur |
| `GET` | `/loans` | Lister les prêts |
| `GET` | `/loans/with-details` | Prêts avec détails |
| `POST` | `/loans` | Créer un prêt |
| `PATCH` | `/loans/:id` | Modifier un prêt |
| `POST` | `/loans/:id/return` | Retourner un livre prêté |
| `DELETE` | `/loans/:id` | Supprimer un prêt |
| `GET` | `/borrowings` | Lister les emprunts personnels |
| `POST` | `/borrowings` | Créer un emprunt personnel |
| `POST` | `/borrowings/:id/return` | Marquer un emprunt comme retourné |
| `DELETE` | `/borrowings/:id` | Supprimer un emprunt personnel |
| `GET` | `/loan-requests/received` | Demandes reçues |
| `GET` | `/loan-requests/sent` | Demandes envoyées |
| `GET` | `/loan-requests/received/pending-count` | Compteur de demandes en attente |
| `POST` | `/loan-requests` | Créer une demande de prêt |
| `POST` | `/loan-requests/:id/accept` | Accepter une demande |
| `POST` | `/loan-requests/:id/reject` | Rejeter une demande |
| `GET` | `/loan-requests/search` | Recherche par secret_code |
| `GET` | `/profile` | Récupérer son profil |
| `PATCH` | `/profile` | Modifier son profil |
| `GET` | `/profile/stats` | Statistiques utilisateur |
| `POST` | `/files/upload/book-cover/:bookId` | Upload couverture livre |
| `POST` | `/files/upload/avatar` | Upload avatar |
| `DELETE` | `/files` | Supprimer un fichier |

