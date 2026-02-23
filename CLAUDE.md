# Claude.md - Guide du Projet Bookmate

## Vue d'ensemble du projet

**Bookmate** est une application mobile React Native pour gérer une bibliothèque personnelle avec suivi des prêts. L'application utilise Expo comme framework, TypeScript pour la typage, et Supabase comme backend.

**Type de projet** : Application mobile cross-platform (iOS, Android, Web)
**Stack principal** : React Native + Expo + TypeScript + Supabase
**État** : En développement actif

---

## Stack Technique

### Frontend
- **React Native 0.81.4** avec **Expo 54** pour le développement mobile cross-platform
- **Expo Router 6.0.8** pour la navigation (file-based routing)
- **TypeScript** pour la sécurité des types (strict mode)
- **React 19.1.0** et React Context API pour la gestion d'état
- **React Native Reanimated 4.1.1** pour les animations performantes
- **React Native Gesture Handler 2.28.0** pour les gestes
- **React Hook Form 7.71.1** pour la gestion des formulaires
- **Lucide React Native 0.544.0** pour les icônes
- **Expo Blur, Expo Linear Gradient** pour les effets visuels
- **React Native Pell Rich Editor** pour l'édition de texte enrichi

### Backend & Base de Données
- **Supabase** (PostgreSQL)
  - Authentification JWT via Supabase Auth
  - API REST auto-générée
  - Row Level Security (RLS) pour la sécurité
- **Expo Secure Store** pour le stockage sécurisé des tokens JWT

### APIs Externes
- **Open Library API** pour récupérer les informations des livres via ISBN
- **Google Books API** (optionnel) pour des données supplémentaires sur les livres

### Development Tools
- **ESLint** pour le linting
- **TypeScript** avec tsconfig strict
- **Prettier** pour le formatage du code

---

## Structure du Projet

```
bookmate/
├── app/                                    # Routes Expo Router (file-based)
│   ├── _layout.tsx                        # Layout racine
│   ├── index.tsx                          # Point d'entrée (redirection)
│   ├── +not-found.tsx                     # Page 404
│   ├── (auth)/                            # Groupe de routes authentification
│   │   ├── _layout.tsx                    # Layout d'authentification
│   │   ├── login.tsx                      # Écran de connexion
│   │   └── register.tsx                   # Écran d'inscription
│   ├── (tabs)/                            # Groupe de routes avec onglets
│   │   ├── _layout.tsx                    # Navigation par onglets (index, loans, profile)
│   │   ├── index.tsx                      # Bibliothèque (liste des livres)
│   │   ├── loans.tsx                      # Gestion des prêts
│   │   └── profile.tsx                    # Profil utilisateur et paramètres
│   ├── book/                              # Routes de gestion des livres
│   │   ├── _layout.tsx                    # Layout pour les routes de livres
│   │   ├── [id].tsx                       # Détail d'un livre
│   │   ├── add.tsx                        # Ajout d'un livre
│   │   ├── scan.tsx                       # Scanner ISBN (Expo Camera)
│   │   ├── smart-import.tsx               # Import intelligent de livres
│   │   └── edit/[id].tsx                  # Modification d'un livre
│   ├── borrower/                          # Routes de gestion des emprunteurs
│   │   ├── _layout.tsx                    # Layout pour les routes d'emprunteurs
│   │   └── add.tsx                        # Ajout d'un emprunteur
│   ├── borrowing/                         # Routes de gestion des emprunts personnels
│   │   ├── _layout.tsx                    # Layout pour les routes d'emprunts
│   │   └── add.tsx                        # Ajout d'un emprunt
│   ├── loan-request/                      # Routes de demandes de prêt inter-utilisateurs
│   │   ├── _layout.tsx                    # Layout pour les routes de demandes
│   │   └── add.tsx                        # Envoyer une demande de prêt (recherche par secret_code)
│   └── loan/                              # Routes de gestion des prêts
│       ├── _layout.tsx                    # Layout pour les routes de prêts
│       └── add.tsx                        # Ajout d'un prêt
├── components/                            # Composants réutilisables
│   ├── ActionMenuBottomSheet.tsx          # Menu d'actions en bas d'écran
│   ├── AddContentModal.tsx                # Modal pour ajouter du contenu
│   ├── BookDetailTabs.tsx                 # Onglets sur la page détail livre
│   ├── BookForm.tsx                       # Formulaire partagé pour ajouter/modifier livre
│   ├── EditPurchaseInfoModal.tsx          # Modal pour éditer infos d'achat
│   ├── FAB.tsx                            # Floating Action Button
│   ├── LoanHistoryCard.tsx                # Carte historique de prêt
│   ├── NoteCard.tsx                       # Carte pour afficher une note
│   ├── QuoteCard.tsx                      # Carte pour afficher une citation
│   ├── ReadingProgressBar.tsx             # Barre de progression de lecture
│   ├── ReadingStatsChart.tsx              # Graphique de statistiques de lecture
│   ├── ReadingStatusSelector.tsx          # Sélecteur de statut de lecture
│   ├── RichTextEditor.tsx                 # Éditeur de texte enrichi
│   ├── RichTextRenderer.tsx               # Rendu de texte enrichi
│   ├── SearchableSelect.tsx               # Select avec recherche
│   ├── StarRating.tsx                     # Composant de notation en étoiles
│   ├── book/                              # Sous-composants pour livres
│   │   ├── BookDetailHeader.tsx           # En-tête du détail livre
│   │   ├── BookDetailTabContent.tsx       # Contenu des onglets détail
│   │   └── BookInfoCard.tsx               # Carte d'infos du livre
│   └── ui/                                # Composants UI génériques (à développer)
├── contexts/                              # React Contexts
│   └── AuthContext.tsx                    # Context d'authentification et thème
├── lib/                                   # Bibliothèques et clients
│   ├── api.ts                             # Utilitaires API génériques
│   ├── authApi.ts                         # API d'authentification
│   ├── bookApi.ts                         # API de gestion des livres
│   ├── borrowerApi.ts                     # API de gestion des emprunteurs
│   ├── borrowingApi.ts                    # API de gestion des emprunts personnels
│   ├── loanApi.ts                         # API de gestion des prêts
│   ├── loanRequestApi.ts                  # API de demandes de prêt inter-utilisateurs
│   ├── profileApi.ts                      # API de gestion du profil
│   └── supabase.ts                        # Configuration et client Supabase
├── hooks/                                 # Hooks personnalisés
│   ├── useBookDetailAnimations.ts         # Animations pour détail livre
│   ├── useBookLocalData.ts                # Gestion locale des données de livre
│   └── useFrameworkReady.ts               # Préparation du framework
├── types/                                 # Définitions TypeScript
│   ├── auth.ts                            # Types pour authentification
│   └── database.ts                        # Types générés de la base de données
├── constants/                             # Constantes
│   └── theme.ts                           # Définitions des thèmes (light/dark)
├── util/                                  # Utilitaires
│   └── date.ts                            # Utilitaires de dates
├── supabase/                              # Configuration Supabase
│   └── migrations/                        # Migrations SQL
│       ├── 20260213110747_create_library_management_schema.sql
│       ├── 20260214120000_add_language_condition_copies_to_books.sql
│       └── 20260214123000_create_profiles_and_trigger.sql
├── assets/                                # Ressources statiques
│   └── images/                            # Images de l'application
├── android/                               # Configuration Android (Expo managed)
├── app.json                               # Configuration Expo
├── eas.json                               # Configuration Expo Application Services
├── tsconfig.json                          # Configuration TypeScript
├── eslint.config.js                       # Configuration ESLint
├── package.json                           # Dépendances et scripts
└── README.md                              # Documentation utilisateur
```

---

## Schéma de Base de Données

### Table `books`
Stocke les informations des livres de la bibliothèque personnelle.

```sql
-- Colonnes principales
id (uuid, primary key)
user_id (uuid, foreign key -> auth.users)
title (text)
authors (text)
isbn (text, nullable)
genre (text, nullable)
cover_image_url (text, nullable)
description (text, nullable)
status (text) -- 'available' ou 'borrowed'
added_date (timestamptz)
created_at (timestamptz)
updated_at (timestamptz)
```

### Table `borrowers`
Stocke les informations des emprunteurs.

```sql
-- Colonnes principales
id (uuid, primary key)
user_id (uuid, foreign key -> auth.users)
name (text)
email (text, nullable)
phone (text, nullable)
created_at (timestamptz)
```

### Table `loans`
Suit les prêts de livres et leurs retours.

```sql
-- Colonnes principales
id (uuid, primary key)
book_id (uuid, foreign key -> books)
borrower_id (uuid, foreign key -> borrowers)
user_id (uuid, foreign key -> auth.users)
loan_date (timestamptz)
expected_return_date (date)
actual_return_date (timestamptz, nullable)
status (text) -- 'active', 'returned', 'overdue'
notes (text, nullable)
created_at (timestamptz)
updated_at (timestamptz)
```

### Table `loan_requests`
Gère les demandes de prêt inter-utilisateurs (découverte via `secret_code`).

```sql
-- Colonnes principales
id (uuid, primary key)
requester_id (uuid, foreign key -> auth.users) -- utilisateur demandeur
owner_id (uuid, foreign key -> auth.users) -- propriétaire du livre
book_id (uuid, foreign key -> books)
status (text) -- 'pending', 'accepted', 'rejected'
message (text, nullable)
created_at (timestamptz)
updated_at (timestamptz)
```

**RLS** : le `requester_id` peut SELECT/INSERT ses demandes ; le `owner_id` peut SELECT/UPDATE les demandes reçues. Index unique partiel `(requester_id, book_id) WHERE status = 'pending'` pour empêcher les doublons.

**Fonctions RPC** :
- `find_books_by_secret_code(p_code text)` — retourne les livres `available` du propriétaire trouvé via `secret_code` (SECURITY DEFINER)
- `find_profile_by_secret_code(p_code text)` — retourne le profil du propriétaire (SECURITY DEFINER)

### Table `borrowings`
Suivi des livres empruntés par l'utilisateur auprès d'autres (hors-app, saisie libre).

```sql
-- Colonnes principales
id (uuid, primary key)
user_id (uuid, foreign key -> auth.users)
book_title (text)
book_author (text, nullable)
lender_name (text) -- nom libre de la personne qui prête
borrow_date (timestamptz)
expected_return_date (date)
actual_return_date (timestamptz, nullable)
status (text) -- 'active', 'returned'
notes (text, nullable)
created_at (timestamptz)
updated_at (timestamptz)
```

**Sécurité** : Toutes les tables ont RLS (Row Level Security) activé. Les utilisateurs ne peuvent accéder qu'à leurs propres données via des politiques SELECT, INSERT, UPDATE, DELETE. Exception : `loan_requests` permet les interactions entre deux utilisateurs (requester et owner).

---

## Flux d'Authentification

1. **Inscription** (`/auth/register`)
   - Formulaire avec email et mot de passe
   - Appel `authApi.signup(email, password)`
   - Crée un utilisateur Supabase Auth + profil dans la table `profiles`
   - Redirection automatique vers `/` (tabs)

2. **Connexion** (`/auth/login`)
   - Formulaire avec email et mot de passe
   - Appel `authApi.login(email, password)`
   - Récupère le JWT et le stocke dans `Expo Secure Store`
   - Redirection automatique vers `/` (tabs)

3. **Gestion de la Session**
   - `AuthContext` maintient l'état de la session
   - Verifies la session au lancement avec `supabase.auth.getSession()`
   - Token JWT automatiquement inclus dans les requêtes
   - Redirection sur `/auth/login` si pas authentifié

---

## Conventions de Code

### TypeScript
- **Strict mode** activé dans `tsconfig.json`
- Toujours utiliser des types explicites pour les props et variables
- Utiliser des interfaces pour les props des composants
- Éviter `any`, préférer les types génériques

### Composants React Native
- **Functional components** avec hooks
- Nommage : `PascalCase` pour les composants
- Destructuration des props avec types explicites
- Utiliser `React.FC<Props>` ou fonction avec typage des paramètres

Exemple :
```typescript
interface MyComponentProps {
  title: string;
  onPress: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title, onPress }) => {
  return (
    <Pressable onPress={onPress}>
      <Text>{title}</Text>
    </Pressable>
  );
};
```

### Nommage des Fichiers
- Composants : `PascalCase.tsx` (ex: `BookCard.tsx`)
- Hooks : `camelCase.ts` (ex: `useBookData.ts`)
- API/Lib : `camelCase.ts` (ex: `bookApi.ts`)
- Types : `camelCase.ts` (ex: `database.ts`)

### Styles
- Utiliser `StyleSheet.create()` de React Native
- Constantes de couleurs et spacing dans `constants/theme.ts`
- Préférer les styles inline pour les états dynamiques avec `reanimated`

### Gestion des États
- **React Context** pour l'authentification et le thème
- **React Hook Form** pour les formulaires
- **Props drilling** pour les petits états locaux
- **Reanimated** pour les animations d'état

---

## Patterns Utilisés

### 1. Route-based Layout (Expo Router)
```
app/
├── (auth)/              # Groupe de routes non-tabs
├── (tabs)/              # Groupe de routes avec tabs
└── book/, loan/, etc.   # Routes dynamiques
```

### 2. Bottom Sheet Modal
Pattern utilisé dans `ActionMenuBottomSheet.tsx` pour les menus d'actions.

### 3. Form Handling
`React Hook Form` pour les formulaires avec validation. Exemple dans `BookForm.tsx`.

### 4. Image Management
- `expo-image-picker` pour sélectionner les images
- `expo-image-manipulator` pour redimensionner
- URLs de couverture sauvegardées dans la base de données

### 5. Scanner de Code-Barres
- `expo-camera` pour l'accès caméra
- Scanner ISBN sur la route `/book/scan`
- Intégration avec l'API Open Library pour récupérer les infos

---

## Clés APIs et Configuration

### Supabase
- Client initialisé dans `lib/supabase.ts`
- Variables d'environnement dans `.env` (à configurer)
- JWT automatiquement inclus dans les headers

### Open Library API
- Endpoint: `https://openlibrary.org/api/books?bibkeys=ISBN:{isbn}&format=json&jscmd=data`
- Gratuit, pas d'authentification requise
- Utilisé pour récupérer les infos de livre par ISBN

---

## Flux de Données Principaux

### 1. Afficher la liste des livres
```
(tabs)/index.tsx 
  → appel bookApi.getBooks(userId)
  → Supabase API GET /books
  → Affichage avec SearchableSelect et filtres
```

### 2. Ajouter un livre
```
book/add.tsx 
  → BookForm composant
  → Scanner ISBN optionnel (book/scan.tsx)
  → Appel bookApi.addBook(bookData)
  → Supabase API POST /books
  → Redirection vers book/[id].tsx
```

### 3. Créer un prêt
```
loan/add.tsx
  → Sélection du livre (disponible)
  → Sélection de l'emprunteur (ou création rapide)
  → Appel loanApi.createLoan(loanData)
  → Supabase API POST /loans + UPDATE books.status
  → Redirection vers (tabs)/loans
```

### 4. Retourner un livre
```
(tabs)/loans.tsx ou book/[id].tsx
  → Appel loanApi.returnLoan(loanId)
  → Supabase API PATCH /loans + UPDATE books.status
  → Mise à jour de l'UI
```

### 5. Enregistrer un emprunt personnel
```
borrowing/add.tsx
  → Saisie libre (titre, auteur, nom du prêteur)
  → Appel borrowingApi.createBorrowing(data)
  → Supabase API POST /borrowings
  → Redirection vers (tabs)/loans (onglet Empruntés)
```

### 6. Envoyer une demande de prêt
```
loan-request/add.tsx
  → Étape 1 : saisir le secret_code d'un utilisateur
  → Appel RPC find_profile_by_secret_code + find_books_by_secret_code
  → Étape 2 : sélectionner un livre + message optionnel
  → Appel loanRequestApi.createLoanRequest(data)
  → Supabase API POST /loan_requests
  → Notification via badge dans l'onglet Demandes
```

### 7. Accepter une demande de prêt
```
(tabs)/loans.tsx → onglet Demandes → Reçues
  → Bouton Accepter
  → Appel loanRequestApi.acceptLoanRequest(requestId)
  → UPDATE loan_requests.status = 'accepted'
  → Auto-création d'un Borrower + Loan
  → UPDATE books.status selon copies
  → Mise à jour de l'UI
```

---

## Hooks Personnalisés

### `useFrameworkReady()`
Préparation du framework au lancement (fonts, splashscreen, etc.)

### `useBookDetailAnimations()`
Gère les animations de la page détail livre

### `useBookLocalData()`
Gère les données locales pour les livres (cache, synchronisation)

---

## Composants Clés

### `BookForm.tsx`
Formulaire réutilisable pour ajouter/modifier un livre. Props:
- `initialData?: Book` - données pré-remplies
- `onSubmit: (data: BookFormData) => Promise<void>` - callback après validation

### `SearchableSelect.tsx`
Select dropdown avec recherche. Props:
- `items: Array<{label, value}>`
- `selectedValue: string`
- `onSelect: (value: string) => void`

### `RichTextEditor.tsx` & `RichTextRenderer.tsx`
Éditeur et rendu de texte enrichi pour les notes/descriptions.

### `ReadingProgressBar.tsx`
Barre de progression avec animations Reanimated.

---

## Variables d'Environnement

```
EXPO_PUBLIC_SUPABASE_URL=https://...supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

Configurées dans `.env` (à créer si nécessaire).

---

## Instructions de Développement

### Setup Initial
```bash
npm install
npm run typecheck
npm run lint
npm run format
```

### Lancer l'App
```bash
npm run dev        # Expo dev server
npm run android    # Build Android
npm run ios        # Build iOS
npm run build:web  # Export web
```

### Scripts Disponibles
- `dev` - Lancer Expo dev server
- `build:web` - Export web avec Expo
- `lint` - Lancer ESLint
- `typecheck` - Vérifier les types TypeScript
- `android` - Build et run Android
- `ios` - Build et run iOS
- `format` - Formater le code avec Prettier

---

## Points Importants pour les Contributions

1. **Toujours typer avec TypeScript** - pas de `any`
2. **Respecter la structure de dossiers** - maintenabilité
3. **Utiliser les patterns existants** - cohérence
4. **Row Level Security** - vérifier que les données sont sécurisées
5. **Valider les formulaires** - côté client ET serveur
6. **Gestion d'erreurs** - afficher des messages clairs à l'utilisateur
7. **États de chargement** - toujours avoir loading/error states
8. **Responsive design** - tester sur différentes tailles d'écran
9. **Tests d'authentification** - logout, rafraîchissement token, etc.
10. **Performance** - optimiser les re-renders, lazy loading d'images

---

## Fonctionnalités Principales

✅ **Implémentées**
- Authentification complète (inscription, connexion, logout)
- Gestion des livres (CRUD)
- Scanner ISBN avec Open Library API
- Gestion des emprunteurs
- Gestion des prêts avec statuts (active, returned, overdue)
- Gestion des emprunts personnels (livres empruntés à d'autres)
- Demandes de prêt inter-utilisateurs (via secret_code)
- Acceptation/refus des demandes avec création automatique de prêt
- Écran Prêts à 3 onglets (Prêtés / Empruntés / Demandes)
- Badge compteur pour les demandes en attente
- Navigation par onglets
- Thème clair/sombre
- Pull-to-refresh
- RLS et sécurité

🚧 **En Développement**
- Import intelligent de livres
- Statistiques avancées
- Upload de photos de couverture

📋 **Améliorations Futures**
- Support offline
- Notifications push
- Export CSV/PDF
- Recherche avancée avec filtres
- Tags et collections
- Suggestions de livres
- Intégration Google Books/Goodreads

---

## Dépannage Courant

### Problèmes TypeScript
- Vérifier `tsconfig.json` strict mode
- Utiliser `npm run typecheck` pour détecter les erreurs
- Vérifier les types dans `types/database.ts`

### Problèmes Supabase
- Vérifier les variables d'environnement
- Vérifier les politiques RLS dans la console Supabase
- Vérifier que l'utilisateur est authentifié

### Problèmes de Performance
- Optimiser les requêtes Supabase (select spécifique)
- Utiliser Reanimated pour les animations lourdes
- Lazy loading des images

---

## Ressources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [Expo Router Guide](https://expo.github.io/router/introduction)
- [TypeScript in React Native](https://reactnative.dev/docs/typescript)

---

**Dernière mise à jour** : Février 2026
**Version du projet** : 1.0.0

