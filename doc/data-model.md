# Modèle de données

> Description des collections MongoDB, des schémas Mongoose, des relations et des index de Roll6.

**Dernière mise à jour :** 7 décembre 2026  
**Version applicable :** `0.1.0`

---

## 1. Vue d'ensemble

Roll6 utilise une base MongoDB unique, configurée par `MONGODB_URI` (par défaut `mongodb://localhost:27017/tableetdes` dans `.env.template`).

```text
┌──────────────┐        ┌──────────────┐
│    users     │──1──0..1──│  profiles  │
│  (Auth.js)   │        │  (Mongoose)  │
└──────┬───────┘        └──────────────┘
       │
       │ 1
       │
       │ N
┌──────▼───────┐
│    tables    │
│  (Mongoose)  │
└──────┬───────┘
       │ N
       │
       │ N (players[])
       ▼
┌──────────────┐
│    users     │
└──────────────┘
```

| Collection | Origine | Rôle |
| --- | --- | --- |
| `users` | Adaptateur Auth.js | Comptes utilisateurs créés lors de la première connexion |
| `accounts` | Adaptateur Auth.js | Comptes de fournisseurs (ici Nodemailer / e-mail) |
| `sessions` | Adaptateur Auth.js | Sessions persistées |
| `verification_tokens` | Adaptateur Auth.js | Jetons de vérification pour les liens magiques |
| `profiles` | Modèle Mongoose `Profile` | Profil public : pseudo, bio, jeux préférés, avatar |
| `tables` | Modèle Mongoose `GameTable` | Tables de jeu publiées et inscriptions |

> Les noms des collections Auth.js sont ceux par défaut de `@auth/mongodb-adapter`. Les collections applicatives utilisent les noms par défaut de Mongoose, sauf `GameTable` qui précise `collection: "tables"`.

---

## 2. Collection `users` (Auth.js)

Gérée par l'adaptateur, pas par un schéma Mongoose du projet.

| Champ | Type | Description |
| --- | --- | --- |
| `_id` | `ObjectId` | Identifiant utilisateur |
| `name` | `string \| null` | Nom éventuel fourni par le fournisseur |
| `email` | `string` | Adresse e-mail, identifiant de connexion |
| `emailVerified` | `Date \| null` | Date de vérification de l'e-mail |
| `image` | `string \| null` | Image de profil du fournisseur (non utilisée pour l'avatar applicatif) |

L'adaptateur MongoDB crée en général un index unique sur `users.email`. La session applicative expose `session.user.id`, utilisé partout pour relier les documents.

### Session

Le callback `session` de `src/lib/auth.ts` remplace `session.user` par l'utilisateur complet renvoyé par l'adaptateur :

```ts
async session({ session, user }) {
  if (user) session.user = user;
  return session;
}
```

Cela garantit la présence de `session.user.id`, mais élargit aussi la session avec tous les champs utilisateur.

---

## 3. Collection `profiles`

**Modèle :** `src/lib/models/Profile.ts`  
**Type applicatif :** `src/lib/types/profile.ts`  
**Relation :** 1 utilisateur → 0 ou 1 profil (`profiles.userId`)

| Champ | Type | Requis | Défaut | Description |
| --- | --- | --- | --- | --- |
| `_id` | `ObjectId` | auto | — | Identifiant du profil |
| `userId` | `ObjectId` (ref `User`) | ✅ | — | Utilisateur propriétaire |
| `username` | `string` | ✅ | — | Pseudo public, utilisé dans `/u/[username]` |
| `name` | `string` | ✅ | — | Nom affiché |
| `website` | `string` | ❌ | — | Site web ou réseau social |
| `bio` | `string` | ✅ | — | Présentation, rendue en Markdown |
| `favoriteGames` | `string[]` | ❌ | `[]` | Jusqu'à 3 jeux préférés (règle Zod) |
| `experience` | `"Débutant" \| "Intermédiaire" \| "Expert"` | ❌ | `"Débutant"` | Niveau d'expérience |
| `image` | `string` | ❌ | — | Nom de fichier d'avatar (`avatar-1.png`, etc.) |
| `createdAt` | `Date` | auto | — | Création (timestamps Mongoose) |
| `updatedAt` | `Date` | auto | — | Dernière modification |

### Règles et contraintes

- `bio` est `required: true` dans le schéma Mongoose, mais le formulaire accepte une chaîne vide. Une bio vide passe donc si le champ est présent.
- `favoriteGames` n'a pas de contrainte de longueur au niveau Mongoose : la limite de 3 est appliquée par `profileSchema` côté client et par `GamesInput`. Les jeux peuvent être choisis dans le catalogue ou saisis librement.
- `image` stocke un **nom de fichier**, pas une URL. La résolution se fait via `getAvatarSource()` dans `src/lib/avatars.ts`.
- `username` n'a **pas d'index unique** actuellement. Voir la section [Index](#7-index).
- Aucun champ e-mail n'est dupliqué dans le profil : les données de contact restent dans `users`.

### Création paresseuse

Aucun profil n'est créé automatiquement à l'inscription. Le premier enregistrement depuis `/dashboard/profile` fait un `findOneAndUpdate(..., { upsert: true })`.

---

## 4. Collection `tables`

**Modèle :** `src/lib/models/GameTable.ts`  
**Type applicatif :** `src/lib/types/table.ts`  
**Collection explicite :** `tables`

| Champ | Type | Requis | Défaut | Description |
| --- | --- | --- | --- | --- |
| `_id` | `ObjectId` | auto | — | Identifiant de la table |
| `userId` | `ObjectId` (ref `User`) | ✅ | — | Meneur de jeu propriétaire |
| `title` | `string` | ✅ | — | Titre de la table |
| `slug` | `string` | ✅ | — | Identifiant d'URL, **unique** |
| `game` | `string` | ✅ | — | Nom du jeu (libre, avec suggestions depuis `src/lib/games.ts`) |
| `category` | `"JDR" \| "Jeu de société"` | ✅ | — | Catégorie du jeu |
| `description` | `string` | ✅ | — | Description, rendue en Markdown |
| `date` | `Date` | ❌ | — | Date et heure de la partie (si prévue) |
| `duration` | `number` | ❌ | `240` | Durée en minutes |
| `location` | `string` | ✅ | — | Ville ou lieu (ou libellé si en ligne) |
| `isOnline` | `boolean` | ❌ | `false` | Partie en ligne |
| `maxPlayers` | `number` | ✅ | — | Nombre maximum de joueurs (`min: 2`, défaut formulaire `5`) |
| `players` | `ObjectId[]` (ref `User`) | ❌ | `[]` | Joueurs inscrits |
| `level` | `"Tous niveaux" \| "Débutant" \| "Intermédiaire" \| "Expert"` | ❌ | `"Tous niveaux"` | Niveau attendu |
| `price` | `number` | ❌ | `0` | Prix par joueur en euros (`min: 0`) |
| `contactUrl` | `string` | ❌ | — | Lien de contact externe (Discord, formulaire…) |
| `status` | `"open" \| "closed" \| "draft"` | ❌ | `"draft"` | Statut des inscriptions |
| `createdAt` | `Date` | auto | — | Création (timestamps) |
| `updatedAt` | `Date` | auto | — | Dernière modification (timestamps) |

### Règles et contraintes

- Le couple `game` / `category` est vérifié dans les Server Actions uniquement pour les jeux connus du catalogue (`getGameCategory`). Un jeu saisi librement est associé à la catégorie choisie dans le formulaire.
- `slug` est généré à la création : `toSlug(title) + "-" + nanoid(10)`. Le slug est stable lors d'une modification (le titre peut changer sans casser l'URL).
- `players` contient des **références** vers `users`, pas des profils dénormalisés. L'API de détail résout les profils à la lecture.
- Le statut `draft` existe mais le formulaire de création envoie `open` par défaut. Un brouillon reste visible via l'API si on ne filtre pas sur `status`, mais la liste publique force `status: "open"`.
- Aucune suppression logique : `DELETE /api/dashboard/tables` retire le document.
- Aucune cascade : supprimer un utilisateur ne supprime ni son profil ni ses tables (non outillé aujourd'hui).

### Statuts

| Statut | Libellé UI | Effet |
| --- | --- | --- |
| `open` | Ouverte | Inscriptions autorisées |
| `closed` | Fermée | Inscriptions refusées |
| `draft` | Brouillon | Non listée publiquement (la liste publique force `open`) |

Une table `open` peut être **complète** si `players.length >= maxPlayers`. L'UI affiche alors « Complète » et l'API refuse l'inscription.

### Niveaux et durées

Les valeurs autorisées sont centralisées dans `src/lib/table-options.ts` :

- niveaux : `Tous niveaux`, `Débutant`, `Intermédiaire`, `Expert` ;
- durées proposées : 1 h, 2 h, 3 h, 4 h, 5 h, 6 h, 8 h, 10 h (la validation accepte 30 à 1440 minutes) ;
- statuts : `open`, `closed`, `draft`.

---

## 5. Relations

| Relation | Cardinalité | Clé | Remarque |
| --- | --- | --- | --- |
| `users` → `profiles` | 1 → 0..1 | `profiles.userId` | Création paresseuse, pas d'index unique |
| `users` → `tables` (meneur) | 1 → N | `tables.userId` | Suppression non cascade |
| `users` ↔ `tables` (joueurs) | N ↔ N | `tables.players[]` | Tableau de références |
| `tables` → `users` (profils joueurs) | N → N | résolution à la lecture | `/api/table` joint les profils |

### Résolution des profils à la lecture

`POST /api/table` :

1. charge la table par `slug` ;
2. collecte `[table.userId, ...table.players]` ;
3. charge les profils correspondants en une requête `$in` ;
4. construit `host` et `playerProfiles` dans la réponse.

Il n'y a pas de `populate()` Mongoose : la jointure est manuelle et renvoie des champs restreints (`userId`, `username`, `name`, `image`).

---

## 6. Cycle de vie des données

### Création d'un utilisateur

```text
Première connexion par lien magique
  → Auth.js crée users (et accounts, verification_tokens)
  → Aucun profil n'est créé
  → L'utilisateur peut naviguer, mais n'apparaît pas dans /u
```

### Création d'un profil

```text
/dashboard/profile → POST /api/dashboard/profile
  → upsert { userId }
  → le profil devient visible dans /u et sur les tables
```

### Création d'une table

```text
/tables/new → createTable()
  → status par défaut "open" (formulaire)
  → players = []
  → visible dans /tables si status = "open" et (date >= aujourd'hui ou date absente)
```

### Inscription

```text
/tables/[slug] → POST /api/table/register { action: "join" }
  → ajout atomique de userId dans players
  → refus si fermée, complète, déjà inscrit ou propriétaire
```

### Désinscription

```text
POST /api/table/register { action: "leave" }
  → retrait de userId du tableau players
```

### Passage dans le passé

Une table dont la `date` est antérieure à `startOfDay(now)` n'apparaît plus dans la liste publique (`includePast` vaut `false` par défaut). Les tables sans date restent visibles (affichées « Date à confirmer »). Toutes restent accessibles par leur slug et dans le tableau de bord du propriétaire.

### Suppression

```text
DELETE /api/dashboard/tables { tableId }
  → suppression physique si userId correspond
  → aucune notification aux joueurs inscrits
```

---

## 7. Index

### Index existants

| Collection | Index | Origine |
| --- | --- | --- |
| `users` | `email` unique (généralement) | Adaptateur Auth.js |
| `tables` | `slug` unique | `unique: true` dans le schéma |
| Toutes | `_id` | Index par défaut MongoDB |

### Index recommandés

| Collection | Index | Priorité | Raison |
| --- | --- | --- | --- |
| `profiles` | `{ userId: 1 }` unique | P0 | Garantir un seul profil par utilisateur (l'upsert suppose l'unicité) |
| `profiles` | `{ username: 1 }` unique (collation insensible à la casse) | P0 | Empêcher les doublons et les courses entre deux vérifications |
| `tables` | `{ userId: 1 }` | P1 | Tableau de bord « mes tables » |
| `tables` | `{ players: 1 }` | P1 | Tableau de bord « mes inscriptions » |
| `tables` | `{ status: 1, date: 1 }` | P1 | Liste publique filtrée et triée |
| `tables` | `{ category: 1, game: 1 }` | P2 | Filtres par catégorie et jeu |
| `tables` | `{ location: 1 }` | P2 | Filtre par lieu (regex non ancrée, index peu utile sans recherche textuelle) |
| `tables` | `{ date: 1, createdAt: -1 }` | P2 | Tri par défaut |

> ⚠️ `username` n'est pas unique au niveau base. `POST /api/dashboard/check-username` est une simple vérification applicative : deux requêtes simultanées peuvent créer deux profils avec le même pseudo. Un index unique est nécessaire avant d'ouvrir davantage la plateforme.

### Script d'indexation proposé

À exécuter une fois sur chaque environnement, après avoir nettoyé les doublons éventuels :

```js
// scripts/ensure-indexes.mjs (à créer)
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db();

await db.collection("profiles").createIndex({ userId: 1 }, { unique: true });
await db.collection("profiles").createIndex(
  { username: 1 },
  { unique: true, collation: { locale: "fr", strength: 2 } },
);
await db.collection("tables").createIndex({ userId: 1 });
await db.collection("tables").createIndex({ players: 1 });
await db.collection("tables").createIndex({ status: 1, date: 1 });
await db.collection("tables").createIndex({ category: 1, game: 1 });

await client.close();
```

> La collation `strength: 2` rend l'unicité insensible à la casse et aux accents. Elle doit être utilisée dans les requêtes de vérification pour être cohérente, ou remplacée par une normalisation du pseudo en minuscules.

---

## 8. Requêtes types

### Liste publique des tables

```js
{
  status: "open",
  $or: [
    { date: { $gte: startOfDay(new Date()) } },
    { date: { $exists: false } },
    { date: null }
  ],
  title: { $regex: "<échappé>", $options: "i" },
  game: "Catan",
  category: "Jeu de société",
  location: { $regex: "<échappé>", $options: "i" }
}
// tri : { date: 1, createdAt: -1 }
// pagination : skip((page - 1) * 8).limit(8)
```

### Inscription atomique

```js
GameTable.findOneAndUpdate(
  {
    _id,
    status: "open",
    players: { $ne: userId },
    $expr: { $lt: [{ $size: "$players" }, "$maxPlayers"] },
  },
  { $addToSet: { players: userId } },
  { new: true },
);
```

### Profil par utilisateur

```js
Profile.findOneAndUpdate(
  { userId },
  { ...body, userId },
  { new: true, upsert: true, setDefaultsOnInsert: true },
);
```

---

## 9. Points d'attention

- **Pas de migrations** : les changements de schéma doivent être accompagnés de scripts de mise à jour idempotents.
- **Pas de validation au niveau collection** : MongoDB ne vérifie pas les schémas Mongoose pour les écritures faites hors Mongoose (ex. script manuel).
- **Pas de transactions** : les opérations actuelles sont atomiques au niveau document, ce qui suffit ; une future inscription avec paiement ou notification nécessitera une stratégie de cohérence.
- **Données personnelles** : `users.email`, `profiles.bio`, `profiles.website` et les inscriptions constituent des données personnelles. Voir [Sécurité & vie privée](./security.md).
- **Nom de base historique** : `tableetdes` dans le template d'environnement, alors que le produit s'appelle Roll6. À aligner lors d'une future migration.
