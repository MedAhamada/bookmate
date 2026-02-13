# Ma Bibliothèque - Application de Gestion de Bibliothèque Personnelle

Une application mobile React Native complète pour gérer votre bibliothèque personnelle avec suivi des prêts, développée avec Expo et Supabase.

## Fonctionnalités

### Authentification
- Inscription et connexion sécurisées avec Supabase Auth
- Gestion automatique des tokens JWT
- Déconnexion
- Redirection automatique selon l'état de connexion

### Gestion des Livres
- Liste des livres avec recherche en temps réel
- Filtres par statut (Tous, Disponibles, Empruntés)
- Ajout de nouveaux livres avec informations complètes :
  - Titre et auteur(s)
  - ISBN
  - Genre/Catégorie
  - URL de la couverture
  - Description
- Modification et suppression de livres
- Affichage détaillé des informations de chaque livre
- Scanner de codes-barres ISBN pour remplissage automatique

### Gestion des Prêts
- Enregistrement des prêts avec :
  - Sélection du livre
  - Sélection de l'emprunteur
  - Date de retour prévue
  - Notes optionnelles
- Liste des prêts actifs et historique
- Filtres par statut (En cours, Retournés, Tous)
- Marquage automatique des prêts en retard
- Retour de livre avec mise à jour automatique du statut
- Historique complet des prêts par livre

### Gestion des Emprunteurs
- Ajout d'emprunteurs avec :
  - Nom complet
  - Email (optionnel)
  - Téléphone (optionnel)
- Liste et gestion des emprunteurs

### Interface Utilisateur
- Design moderne et intuitif
- Navigation par onglets (Bibliothèque, Prêts, Profil)
- Mode sombre/clair avec basculement instantané
- Animations fluides avec React Native Reanimated
- Interface responsive
- Pull-to-refresh sur toutes les listes
- Gestion complète des états de chargement et d'erreur

## Stack Technique

### Frontend
- **React Native** avec **Expo** (SDK 54)
- **Expo Router** pour la navigation
- **TypeScript** pour la sécurité des types
- **React Context API** pour la gestion d'état
- **React Native Gesture Handler** pour les gestures
- **React Native Reanimated** pour les animations
- **Expo Camera** pour le scanner de codes-barres
- **Lucide React Native** pour les icônes

### Backend
- **Supabase** pour :
  - Base de données PostgreSQL
  - Authentification JWT
  - API REST automatique
  - Row Level Security (RLS)
- **Expo Secure Store** pour le stockage sécurisé des tokens

### APIs Externes
- **Open Library API** pour la récupération automatique des informations de livres via ISBN

## Structure du Projet

```
project/
├── app/                          # Routes de l'application
│   ├── (auth)/                   # Routes d'authentification
│   │   ├── login.tsx             # Écran de connexion
│   │   ├── register.tsx          # Écran d'inscription
│   │   └── _layout.tsx           # Layout d'authentification
│   ├── (tabs)/                   # Routes avec navigation par onglets
│   │   ├── index.tsx             # Écran Bibliothèque
│   │   ├── loans.tsx             # Écran Prêts
│   │   ├── profile.tsx           # Écran Profil
│   │   └── _layout.tsx           # Layout des onglets
│   ├── book/                     # Routes de gestion des livres
│   │   ├── [id].tsx              # Détail d'un livre
│   │   ├── add.tsx               # Ajout d'un livre
│   │   ├── scan.tsx              # Scanner ISBN
│   │   └── edit/[id].tsx         # Modification d'un livre
│   ├── loan/                     # Routes de gestion des prêts
│   │   └── add.tsx               # Ajout d'un prêt
│   ├── borrower/                 # Routes de gestion des emprunteurs
│   │   └── add.tsx               # Ajout d'un emprunteur
│   ├── index.tsx                 # Point d'entrée avec redirection
│   └── _layout.tsx               # Layout racine
├── contexts/                     # Contexts React
│   └── AuthContext.tsx           # Context d'authentification et thème
├── lib/                          # Bibliothèques et utilitaires
│   └── supabase.ts               # Configuration du client Supabase
├── types/                        # Définitions TypeScript
│   └── database.ts               # Types de la base de données
├── constants/                    # Constantes
│   └── theme.ts                  # Définitions des thèmes clair/sombre
└── hooks/                        # Hooks personnalisés
    └── useFrameworkReady.ts      # Hook de préparation du framework
```

## Schéma de Base de Données

### Table `books`
Stocke les informations des livres de la bibliothèque personnelle.

| Colonne           | Type        | Description                          |
|-------------------|-------------|--------------------------------------|
| id                | uuid        | Identifiant unique                   |
| user_id           | uuid        | ID de l'utilisateur propriétaire     |
| title             | text        | Titre du livre                       |
| authors           | text        | Auteur(s) du livre                   |
| isbn              | text        | ISBN (optionnel)                     |
| genre             | text        | Genre/Catégorie (optionnel)          |
| cover_image_url   | text        | URL de la couverture (optionnel)     |
| description       | text        | Description (optionnel)              |
| status            | text        | Statut : 'available' ou 'borrowed'   |
| added_date        | timestamptz | Date d'ajout à la bibliothèque       |
| created_at        | timestamptz | Date de création de l'enregistrement |
| updated_at        | timestamptz | Date de dernière mise à jour         |

### Table `borrowers`
Stocke les informations des personnes pouvant emprunter des livres.

| Colonne    | Type        | Description                          |
|------------|-------------|--------------------------------------|
| id         | uuid        | Identifiant unique                   |
| user_id    | uuid        | ID de l'utilisateur propriétaire     |
| name       | text        | Nom complet de l'emprunteur          |
| email      | text        | Email (optionnel)                    |
| phone      | text        | Téléphone (optionnel)                |
| created_at | timestamptz | Date de création de l'enregistrement |

### Table `loans`
Suit les prêts de livres et leurs retours.

| Colonne              | Type        | Description                               |
|----------------------|-------------|-------------------------------------------|
| id                   | uuid        | Identifiant unique                        |
| book_id              | uuid        | Référence vers la table books             |
| borrower_id          | uuid        | Référence vers la table borrowers         |
| user_id              | uuid        | ID de l'utilisateur propriétaire          |
| loan_date            | timestamptz | Date du prêt                              |
| expected_return_date | date        | Date de retour prévue                     |
| actual_return_date   | timestamptz | Date de retour réelle (nullable)          |
| status               | text        | Statut : 'active', 'returned', 'overdue'  |
| notes                | text        | Notes supplémentaires (optionnel)         |
| created_at           | timestamptz | Date de création de l'enregistrement      |
| updated_at           | timestamptz | Date de dernière mise à jour              |

## Sécurité

L'application implémente une sécurité robuste avec Row Level Security (RLS) :

- Toutes les tables ont RLS activé
- Les utilisateurs ne peuvent accéder qu'à leurs propres données
- Politiques séparées pour SELECT, INSERT, UPDATE, DELETE
- Vérification automatique de l'authentification et de la propriété des données
- Tokens JWT stockés de manière sécurisée avec Expo Secure Store
- Sessions automatiquement rafraîchies

## Installation et Configuration

### Prérequis
- Node.js 18 ou supérieur
- npm ou yarn
- Compte Supabase (gratuit)

### Installation

1. Clonez le dépôt et installez les dépendances :
```bash
npm install
```

2. Les variables d'environnement Supabase sont déjà configurées dans `.env`

3. Le schéma de base de données a déjà été créé automatiquement

### Lancement de l'Application

```bash
npm run dev
```

L'application est accessible via :
- **Web** : Ouvrez l'URL affichée dans votre navigateur
- **iOS** : Scannez le QR code avec l'application Expo Go
- **Android** : Scannez le QR code avec l'application Expo Go

## Utilisation

### Première Utilisation

1. **Inscription** : Créez un compte avec votre email et mot de passe
2. **Ajout de livres** :
   - Cliquez sur le bouton "+" dans l'onglet Bibliothèque
   - Remplissez les informations manuellement ou scannez un ISBN
3. **Ajout d'emprunteurs** :
   - Lors de la création d'un prêt, cliquez sur "+" à côté de "Emprunteur"
   - Ajoutez les informations de contact
4. **Création de prêts** :
   - Sélectionnez un livre disponible
   - Choisissez un emprunteur
   - Définissez la date de retour prévue
   - Ajoutez des notes si nécessaire

### Scanner ISBN

1. Ouvrez le formulaire d'ajout de livre
2. Cliquez sur "Scanner un code-barres ISBN"
3. Autorisez l'accès à la caméra
4. Positionnez le code-barres dans le cadre
5. Les informations du livre seront automatiquement récupérées via Open Library API

### Gestion des Thèmes

- Accédez à l'onglet "Profil"
- Cliquez sur la ligne "Mode sombre/clair" pour basculer
- Le thème est appliqué instantanément dans toute l'application

## APIs Utilisées

### Supabase API
L'application utilise l'API REST auto-générée de Supabase pour :
- `POST /auth/signup` : Inscription
- `POST /auth/signin` : Connexion
- `GET /books` : Liste des livres
- `POST /books` : Ajout d'un livre
- `GET /books/:id` : Détail d'un livre
- `PATCH /books/:id` : Modification d'un livre
- `DELETE /books/:id` : Suppression d'un livre
- `GET /loans` : Liste des prêts
- `POST /loans` : Création d'un prêt
- `PATCH /loans/:id` : Retour d'un livre
- `GET /borrowers` : Liste des emprunteurs
- `POST /borrowers` : Ajout d'un emprunteur

### Open Library API
- `GET /api/books?bibkeys=ISBN:{isbn}&format=json&jscmd=data` : Récupération des informations d'un livre par ISBN

## Fonctionnalités Avancées

### Validation des Formulaires
- Validation en temps réel des champs requis
- Messages d'erreur clairs et contextuels
- Désactivation des boutons pendant le chargement

### Gestion des États
- États de chargement (loading states) sur toutes les opérations async
- Pull-to-refresh sur toutes les listes
- Gestion des erreurs avec messages utilisateur
- État vide avec messages et icônes appropriés

### Performances
- Requêtes optimisées avec select spécifiques
- Indexes sur les colonnes fréquemment interrogées
- Triggers pour mise à jour automatique des timestamps
- Chargement paresseux (lazy loading) des images

## Améliorations Futures

- Support offline avec synchronisation
- Notifications push pour les retards
- Export des données en CSV/PDF
- Statistiques avancées (livres les plus prêtés, emprunteurs fréquents, etc.)
- Upload de photos de couverture
- Recherche avancée avec filtres multiples
- Tags et collections personnalisées
- Suggestions de livres basées sur les genres préférés
- Intégration avec d'autres APIs de livres (Google Books, Goodreads)

## Dépannage

### La caméra ne fonctionne pas
- Vérifiez que les permissions sont accordées
- Sur web, la caméra nécessite HTTPS
- Certains navigateurs peuvent bloquer l'accès à la caméra

### Problèmes de connexion à Supabase
- Vérifiez que les variables d'environnement sont correctes
- Assurez-vous que vous avez une connexion internet
- Les politiques RLS peuvent bloquer l'accès - vérifiez la console Supabase

### L'application ne démarre pas
- Supprimez `node_modules` et réinstallez : `rm -rf node_modules && npm install`
- Nettoyez le cache Expo : `npx expo start --clear`

## Support

Pour toute question ou problème, consultez la documentation :
- [Expo Documentation](https://docs.expo.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [React Native Documentation](https://reactnative.dev/)

## Licence

MIT
