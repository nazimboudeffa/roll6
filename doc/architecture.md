# Architecture

> Vue d'ensemble technique de Roll6 : stack, organisation du code, flux de données, authentification et décisions structurantes.

**Dernière mise à jour :** 7 décembre 2026  
**Version applicable :** `0.1.0`

---

## 1. Résumé

Roll6 est une application web **Next.js 16** utilisant l'**App Router**, écrite en **TypeScript** et persistée dans **MongoDB**.

L'application suit une architecture volontairement simple :

- les **pages** rendent l'interface et délèguent la plupart des lectures à des routes API ;
- les **Server Actions** gèrent les créations et modifications de tables ;
- les **Route Handlers** gèrent les lectures, les inscriptions et les opérations du tableau de bord ;
- **NextAuth v5** gère l'authentification sans mot de passe par **lien magique e-mail** ;
- **Mongoose** sert de couche applicative pour MongoDB, tandis que le **driver MongoDB natif** est utilisé par l'adaptateur Auth.js.

Il n'y a pas de couche service ou repository séparée : la logique métier réside dans les route handlers, les Server Actions et les modèles Mongoose.

---

## 2. Stack technique

| Domaine | Choix | Version / détail |
| --- | --- | --- |
| Framework | Next.js | `16.5.0` (App Router, React Server Components) |
| UI | React | `19.3.1` |
| Langage | TypeScript | `5.x`, mode `strict` |
| Styles | Tailwind CSS | `3.4.x` + `tailwindcss-animate` |
| Composants | shadcn/ui | style `new-york`, base `neutral`, icônes Lucide |
| Base de données | MongoDB | via `mongodb` `6.x` et `mongoose` `8.x` |
| Authentification | NextAuth (Auth.js) | `5.0.0-beta.32`, provider Nodemailer |
| E-mails | Nodemailer | `8.x`, transport SMTP |
| Validation | Zod | `3.24.x` |
| Formulaires | React Hook Form | `7.54.x` + `@hookform/resolvers` |
| Markdown | react-markdown | `10.x` |
| Notifications | Sonner | `2.x` |
| Dates | date-fns | `4.1.x`, locale `fr` |
| Analytics | Plausible | script chargé depuis `plausible.codewithadu.de` |
| Polices | Geist Sans / Geist Mono | fichiers locaux dans `src/app/fonts` |

**Prérequis d'exécution :** Node.js `>= 20.9.0` (imposé par Next.js 16), MongoDB accessible et un serveur SMTP pour les liens de connexion.

---

## 3. Vue d'ensemble

```text
┌─────────────────────────────────────────────────────────────────────┐
│                            Navigateur                                │
│  Pages React │ Formulaires RHF/Zod │ Client NextAuth │ Toasts Sonner │
└───────────────┬─────────────────────────────────────────────────────┘
                │ HTTPS (cookies de session)
┌───────────────▼─────────────────────────────────────────────────────┐
│                         Application Next.js                          │
│                                                                      │
│  App Router                                                          │
│  ├─ Pages serveur (layout, pages dynamiques)                         │
│  ├─ Pages client ("use client")                                      │
│  ├─ Server Actions (createTable, updateTable)                        │
│  └─ Route Handlers (/api/*)                                          │
│                                                                      │
│  proxy.ts ──► auth() (protection/population de session)              │
│                                                                      │
│  Couche données                                                      │
│  ├─ src/lib/config-db.ts ──► Mongoose (modèles Profile, GameTable)   │
│  └─ src/lib/db.ts ─────────► MongoClient natif (adaptateur Auth.js)  │
└───────────────┬───────────────────────────────┬──────────────────────┘
                │                               │
        ┌───────▼────────┐              ┌───────▼────────┐
        │    MongoDB     │              │  Serveur SMTP  │
        │ users, tables, │              │ lien magique   │
        │ profiles, ...  │              │                │
        └────────────────┘              └────────────────┘
```

---

## 4. Organisation du code

```text
src/
├── app/
│   ├── layout.tsx                  # Layout racine : AuthProvider, Navbar, Footer, Toaster, Plausible
│   ├── page.tsx                    # Landing page (client)
│   ├── globals.css                 # Tailwind + variables de thème
│   ├── about/                      # Page « À propos »
│   ├── docs/                       # Page documentation publique (contenu statique)
│   ├── tos/                        # Conditions d'utilisation
│   ├── privacy-policy/             # Politique de confidentialité
│   ├── auth/
│   │   ├── sign-in/                # Formulaire de connexion e-mail
│   │   └── verify-request/         # Confirmation d'envoi du lien magique
│   ├── tables/
│   │   ├── page.tsx                # Liste + filtres + pagination (client)
│   │   ├── new/                    # Création de table (client + Server Action)
│   │   └── [slug]/                 # Détail d'une table
│   ├── u/
│   │   ├── page.tsx                # Annuaire des profils
│   │   └── [username]/             # Profil public
│   ├── dashboard/
│   │   ├── page.tsx                # Tableau de bord (client)
│   │   ├── profile/                # Édition du profil
│   │   └── tables/
│   │       ├── [slug]/             # Vue d'une table possédée
│   │       └── edit/[slug]/        # Édition + Server Action
│   ├── table-submitted|edited|deleted/  # Pages de confirmation
│   └── api/                        # Route Handlers (voir `api.md`)
├── assets/                         # Avatars et visuels importés
├── components/
│   ├── ui/                         # Primitives shadcn/ui
│   ├── Navbar.tsx, Footer.tsx      # Structure globale
│   ├── Hero.tsx, Problem.tsx, Features.tsx, Testimonials.tsx
│   ├── Table*.tsx                  # Liste, filtres, détail, formulaire
│   ├── MyTables.tsx, RegisteredTables.tsx
│   ├── ProfilePage.tsx, GamesInput.tsx, CityInput.tsx
│   └── LoadingButton.tsx
└── lib/
    ├── auth.ts                     # Configuration NextAuth
    ├── db.ts                       # MongoClient natif (Auth.js)
    ├── config-db.ts                # Connexion Mongoose mise en cache
    ├── models/                     # Schémas Mongoose : GameTable, Profile
    ├── types/                      # Types applicatifs : table, profile
    ├── validations.ts              # Schémas Zod partagés
    ├── games.ts                    # Catalogue de jeux + helpers
    ├── table-options.ts            # Statuts, niveaux, durées
    ├── helpers.ts                  # Formatage dates, durées, prix, slug
    ├── avatars.ts                  # Sélection d'avatar
    ├── cities.ts / cities-list.ts  # Autocomplétion des villes
    ├── reserved-usernames.ts       # Pseudos interdits
    └── utils.ts                    # cn() pour les classes Tailwind
```

### Alias d'import

`@/*` pointe vers `src/*` (voir `tsconfig.json`). Les imports doivent toujours utiliser cet alias plutôt que des chemins relatifs profonds.

---

## 5. Modèle de rendu

Next.js 16 introduit plusieurs changements exploités par le projet :

- les `params` des pages dynamiques sont des **Promises** (`await params`) ;
- le fichier `middleware.ts` a été remplacé par **`proxy.ts`** ;
- le compilateur React est activé par défaut (une règle ESLint est volontairement passée en `warn` pour les `setState` dans les effets de chargement).

### Pages serveur vs pages client

| Type | Exemples | Rôle |
| --- | --- | --- |
| Serveur | `layout.tsx`, `tables/[slug]/page.tsx`, `u/[username]/page.tsx`, pages de confirmation | Lecture des `params`, composition, rendu initial |
| Client (`"use client"`) | `page.tsx` d'accueil, `/tables`, `/dashboard`, formulaires | État local, `fetch`, `useSession`, interactions |

La majorité des données est chargée **côté client après hydratation** via `fetch`. Les pages serveur ne font donc pas de requête MongoDB directe : elles passent le `slug` ou le `username` à un composant client qui appelle l'API.

**Conséquence :** le premier rendu des listes est un état de chargement, et le SEO des contenus dynamiques (tables, profils) est faible. Une évolution vers des Server Components pour les lectures est proposée dans la [roadmap](./roadmap.md).

---

## 6. Flux applicatifs

### 6.1 Authentification par lien magique

```text
Utilisateur                Application                     SMTP / MongoDB
    │                           │                                │
    │ saisit son e-mail         │                                │
    ├──────────────────────────►│ /auth/sign-in                  │
    │                           │ signIn("nodemailer", email)    │
    │                           ├───────────────────────────────►│ envoi du lien
    │                           │                                │
    │ clique sur le lien        │                                │
    ├──────────────────────────►│ /api/auth/callback/nodemailer  │
    │                           │ vérifie le token               │
    │                           ├───────────────────────────────►│ crée/retrouve User
    │                           │ crée la session                │
    │◄──────────────────────────┤ cookie de session              │
    │                           │                                │
    │ accède à /dashboard       │ auth() retourne la session     │
    ├──────────────────────────►│                                │
```

- Pas de mot de passe, pas d'inscription séparée : le premier lien crée l'utilisateur.
- L'adaptateur `@auth/mongodb-adapter` gère les collections `users`, `accounts`, `sessions` et `verification_tokens`.
- Les pages appelant `useSession()` redirigent l'utilisateur non connecté vers `/auth/sign-in?callbackUrl=...`.
- Les routes API et Server Actions sensibles revérifient la session avec `auth()`.

### 6.2 Parcourir et filtrer les tables

```text
/tables (client)
  ├─ lit les query params : title, game, category, location, page
  ├─ POST /api/tables { filtres, page, tablesPerPage: 8, status: "open" }
  │     ├─ construit un filtre Mongo ($regex échappé, égalité, date >= aujourd'hui ou absente)
  │     ├─ trie par date croissante puis createdAt décroissant
  │     └─ renvoie { tables, total }
  └─ affiche TableResults + pagination
```

Le composant `TableFilterSidebar` synchronise les filtres dans l'URL. La sélection d'une catégorie réinitialise le jeu incompatible, et inversement.

### 6.3 Créer une table

```text
/tables/new (client)
  ├─ vérifie la session côté client
  ├─ TableForm (React Hook Form + Zod)
  └─ onSubmit → Server Action createTable(formData)
        ├─ auth()
        ├─ connectDB()
        ├─ createTableSchema.safeParse(...)
        ├─ vérifie que le jeu appartient bien à la catégorie
        ├─ génère slug = toSlug(title) + "-" + nanoid(10)
        └─ GameTable.create({ ..., players: [], userId })
              ↓
        redirection vers /table-submitted
```

### 6.4 S'inscrire ou se désinscrire

```text
/tables/[slug] (client)
  └─ POST /api/table/register { slug, action: "join" | "leave" }
        ├─ auth() obligatoire
        ├─ refuse si l'utilisateur est le meneur
        ├─ "leave"  : $pull du tableau players
        └─ "join"   : findOneAndUpdate atomique avec conditions
                       status = "open"
                       players ne contient pas déjà l'utilisateur
                       $size(players) < maxPlayers
```

L'inscription est **atomique** : la condition et l'ajout sont faits dans la même requête MongoDB, ce qui évite le dépassement de capacité en cas de requêtes concurrentes.

### 6.5 Modifier ou supprimer une table

- **Modifier** : `/dashboard/tables/edit/[slug]` charge la table via `POST /api/dashboard/table` (filtré par `userId`), puis appelle la Server Action `updateTable`. Celle-ci revérifie la propriété avec `findOneAndUpdate({ _id, userId })`.
- **Supprimer** : `DELETE /api/dashboard/tables` avec `{ tableId }`, filtré par `userId`. La suppression est physique, sans corbeille ni cascade.

### 6.6 Profil

- Création/mise à jour via `POST /api/dashboard/profile` (upsert par `userId`).
- Lecture publique via `GET /api/profile?username=...` et `GET /api/profiles`.
- L'avatar est stocké comme **nom de fichier** (`avatar-1.png`, etc.) et résolu côté client par `getAvatarSource`.
- Les pseudos réservés sont contrôlés côté client et dans `POST /api/dashboard/check-username`.

---

## 7. Accès aux données

Le projet utilise **deux connexions MongoDB distinctes**, volontairement :

| Fichier | Client | Usage |
| --- | --- | --- |
| `src/lib/config-db.ts` | Mongoose | Modèles applicatifs (`Profile`, `GameTable`) |
| `src/lib/db.ts` | `MongoClient` natif | Adaptateur NextAuth (`MongoDBAdapter`) |

### Cache de connexion Mongoose

`connectDB()` met en cache la connexion et la promesse dans `globalThis.mongooseCache`. Cela évite de recréer une connexion à chaque rechargement à chaud en développement et à chaque invocation de route handler.

```ts
const cached = globalThis.mongooseCache ?? { conn: null, promise: null };
```

### Pourquoi deux clients ?

L'adaptateur Auth.js attend un `MongoClient` natif, tandis que le reste de l'application utilise Mongoose pour les schémas et les types. Les deux pointent vers la même base via `MONGODB_URI`.

**Point d'attention :** les deux clients ont des cycles de vie séparés. Une future évolution pourrait passer l'instance Mongoose à l'adaptateur (`MongoDBAdapter(mongoose.connection.getClient())`) pour unifier la connexion.

---

## 8. Authentification et autorisation

### Configuration NextAuth

`src/lib/auth.ts` :

- adaptateur MongoDB ;
- provider `Nodemailer` (lien magique) ;
- pages personnalisées `/auth/sign-in` et `/auth/verify-request` ;
- callback `session` qui injecte l'utilisateur complet (dont `id`) dans la session.

### Rôle de `proxy.ts`

```ts
export { auth as proxy } from "@/lib/auth";
```

Ce proxy exécute `auth()` sur les requêtes qui le traversent et attache `req.auth`. **Il ne bloque pas les routes par lui-même** : il n'y a pas de callback `authorized` ni de matcher restrictif. La véritable protection est assurée dans chaque route handler et Server Action par :

```ts
const session = await auth();
if (!session?.user?.id) {
  return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
}
```

### Matrice d'autorisation

| Ressource | Public | Connecté | Propriétaire |
| --- | --- | --- | --- |
| Liste des tables | ✅ | ✅ | ✅ |
| Détail d'une table | ✅ | ✅ | ✅ |
| Créer une table | ❌ | ✅ | — |
| Modifier/supprimer sa table | ❌ | — | ✅ (`userId`) |
| Rejoindre/quitter une table | ❌ | ✅ (sauf meneur) | — |
| Lister les profils | ✅ | ✅ | ✅ |
| Modifier son profil | ❌ | ✅ | ✅ |
| Voir ses tables/inscriptions | ❌ | ✅ | ✅ |

Il n'existe pas de rôle administrateur ni de modération dans la version actuelle.

---

## 9. Validation et gestion des erreurs

### Validation

- **Zod** est la source de vérité pour les tables (`createTableSchema`), les filtres (`tableFilterSchema`), la connexion (`singInSchema`, avec une faute de frappe historique) et le profil (`profileSchema`).
- Les schémas sont utilisés côté client (React Hook Form) et côté serveur pour la création/modification de tables.
- ⚠️ Les routes de profil (`/api/profile`, `/api/dashboard/profile`) **ne revalident pas** le corps avec `profileSchema` ; elles enregistrent le JSON reçu après avoir forcé `userId`. Voir [Sécurité](./security.md).

### Erreurs

- Les routes API renvoient en général `{ error: "message" }` avec un code `4xx/5xx`.
- La route de liste `/api/tables` renvoie `{ message: "Error", error }`, ce qui peut exposer l'objet d'erreur interne.
- Les Server Actions lèvent des exceptions, interceptées par `TableForm` qui affiche un toast Sonner.
- Il n'y a pas de `error.tsx`, `not-found.tsx` ni de gestion globale des erreurs dans l'App Router.

---

## 10. Décisions d'architecture

| Décision | Justification | Conséquence |
| --- | --- | --- |
| Next.js App Router | Rendu hybride, Server Actions, structure par routes | Mélange actuel de pages serveur et client |
| MongoDB + Mongoose | Flexibilité du document, modèle proche du JSON | Pas de migrations SQL, index à gérer manuellement |
| Auth.js + lien magique | Pas de gestion de mots de passe, friction minimale | Dépendance forte au SMTP et à la délivrabilité e-mail |
| Deux clients MongoDB | Contrainte de l'adaptateur Auth.js | Deux pools de connexions, à unifier plus tard |
| Server Actions pour l'écriture des tables | Moins de code, appels typés | Couplage à Next.js, erreurs moins structurées que l'API |
| API REST pour les lectures | Simplicité des `fetch` côté client | Pas de cache RSC, SEO faible |
| Zod partagé client/serveur | Une seule définition des règles | Certaines routes ne l'utilisent pas encore |
| shadcn/ui + Tailwind | Composants accessibles et personnalisables | Dépendance à la duplication locale des primitives |
| Slug + nanoid | URL lisibles et uniques | Pas de gestion de collision explicite (retry absent) |

---

## 11. Contraintes et dette technique

| Sujet | État | Impact |
| --- | --- | --- |
| Tests automatisés | ❌ Aucun | Régressions non détectées |
| CI/CD | ❌ Aucun workflow | Qualité dépendante de la discipline locale |
| Validation serveur des profils | ⚠️ Partielle | Mass assignment, pseudos réservés contournables |
| Index MongoDB | ⚠️ Seul `slug` est unique | Performances et doublons de pseudos |
| SEO des pages dynamiques | ⚠️ Faible | Contenu chargé côté client |
| Mode sombre | ⚠️ Variables CSS présentes, non activé | `next-themes` installé mais pas branché |
| Typographie | ⚠️ Geist chargé mais `body` en Arial | Incohérence visuelle |
| Gestion d'erreurs UI | ⚠️ Peu de `error.tsx`/`not-found.tsx` | Expérience dégradée en cas d'échec |
| Rate limiting | ❌ Aucun | Enumération de pseudos, spam potentiel |
| Notifications e-mail | ❌ Aucune après inscription | Les joueurs ne sont pas prévenus |
| RGPD | ⚠️ Pages légales présentes, droits non outillés | Export/suppression de compte absents |
| Observabilité | ⚠️ Plausible uniquement | Pas de logs structurés ni d'alerting |
| Nommage historique | ⚠️ Redirections `/jobs` → `/tables` | Dette de migration dans `next.config.ts` |

---

## 12. Évolutions structurelles recommandées

1. **Créer une couche de services** (`src/lib/services/`) pour sortir la logique des route handlers et faciliter les tests.
2. **Centraliser la gestion des erreurs API** avec un helper `apiError(status, code, message)`.
3. **Valider toutes les mutations** avec Zod, y compris les profils.
4. **Ajouter les index MongoDB** et une stratégie de migration (scripts idempotents).
5. **Passer les lectures publiques en Server Components** ou ajouter un cache (`unstable_cache`, `revalidateTag`).
6. **Unifier les clients MongoDB** si l'adaptateur le permet.
7. **Introduire des tests** (Vitest pour la logique, Playwright pour les parcours).
8. **Brancher le mode sombre** et corriger la typographie.

Ces évolutions sont détaillées et priorisées dans la [feuille de route](./roadmap.md).
