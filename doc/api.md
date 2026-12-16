# API

> Contrats des routes HTTP et des Server Actions de Roll6.

**Dernière mise à jour :** 7 décembre 2026  
**Version applicable :** `0.1.0`

---

## 1. Conventions

- **Format :** JSON uniquement (`Content-Type: application/json`), sauf les Server Actions qui reçoivent un `FormData`.
- **Authentification :** cookie de session NextAuth. Les routes protégées renvoient `401` si `auth()` ne trouve pas de session.
- **Autorisation :** filtrée par `userId` pour les ressources possédées (tables, profil).
- **Codes utilisés :** `200`, `400`, `401`, `403`, `404`, `500`.
- **Pas de versionnement d'API** (`/api/v1` n'existe pas).
- **Pas de pagination** sur les endpoints du tableau de bord et des profils.
- Les erreurs suivent majoritairement la forme `{ "error": "message" }`. La liste des tables fait exception avec `{ "message": "Error", "error": ... }`.

### Base URL

```text
http://localhost:3000
```

---

## 2. Vue d'ensemble

| Méthode | Route | Auth | Usage |
| --- | --- | --- | --- |
| `POST` | `/api/tables` | Public | Lister/filtrer les tables |
| `POST` | `/api/table` | Public | Détail d'une table par slug |
| `POST` | `/api/table/register` | ✅ | Rejoindre ou quitter une table |
| `GET` | `/api/profiles` | Public | Lister les profils |
| `GET` | `/api/profiles?username=` | Public | Profil par pseudo |
| `GET` | `/api/profile?username=` | Public | Profil par pseudo (variante) |
| `POST` | `/api/profile` | ✅ | Upsert de son profil (route historique) |
| `GET` | `/api/dashboard/tables` | ✅ | Lister ses tables |
| `DELETE` | `/api/dashboard/tables` | ✅ | Supprimer une de ses tables |
| `POST` | `/api/dashboard/table` | ✅ | Charger une de ses tables par slug |
| `GET` | `/api/dashboard/registered-tables` | ✅ | Lister ses inscriptions |
| `GET` | `/api/dashboard/profile` | ✅ | Charger son profil |
| `POST` | `/api/dashboard/profile` | ✅ | Créer/mettre à jour son profil |
| `GET` | `/api/dashboard/avatar` | ✅ | Charger son avatar |
| `POST` | `/api/dashboard/check-username` | Public | Vérifier la disponibilité d'un pseudo |
| `GET/POST` | `/api/auth/[...nextauth]` | Public | Handlers Auth.js |

### Server Actions

| Action | Fichier | Auth | Usage |
| --- | --- | --- | --- |
| `createTable(formData)` | `src/app/tables/new/actions.ts` | ✅ | Créer une table |
| `updateTable(formData)` | `src/app/dashboard/tables/edit/[slug]/actions.ts` | ✅ | Modifier une table possédée |

---

## 3. Routes publiques

### 3.1 `POST /api/tables` — Lister les tables

Recherche paginée des tables. Les tables passées sont exclues par défaut.

**Corps de requête**

| Champ | Type | Défaut | Description |
| --- | --- | --- | --- |
| `title` | `string` | — | Recherche partielle insensible à la casse |
| `game` | `string` | — | Nom exact du jeu (ignoré si `"Tous les jeux"`) |
| `category` | `string` | — | `"JDR"` ou `"Jeu de société"` (ignoré si `"Toutes"`) |
| `location` | `string` | — | Recherche partielle insensible à la casse |
| `status` | `string` | — | `open`, `closed`, `draft` ou `all` |
| `page` | `number` | `1` | Page courante |
| `tablesPerPage` | `number` | `8` | Taille de page |
| `includePast` | `boolean` | `false` | Inclure les tables passées |

```json
{
  "title": "crypte",
  "category": "JDR",
  "game": "Donjons & Dragons 5e",
  "location": "Lyon",
  "status": "open",
  "page": 1,
  "tablesPerPage": 8
}
```

**Réponse `200`**

```json
{
  "tables": [
    {
      "_id": "674f...",
      "userId": "674e...",
      "title": "La crypte du roi déchu",
      "slug": "la-crypte-du-roi-dechu-AbC123xYz9",
      "game": "Donjons & Dragons 5e",
      "category": "JDR",
      "description": "...",
      "date": "2027-01-15T19:00:00.000Z",
      "duration": 240,
      "location": "Lyon",
      "isOnline": false,
      "maxPlayers": 5,
      "players": ["674e..."],
      "level": "Tous niveaux",
      "status": "open",
      "createdAt": "2026-12-01T10:00:00.000Z",
      "updatedAt": "2026-12-01T10:00:00.000Z"
    }
  ],
  "total": 1
}
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `500` | Erreur MongoDB ou JSON invalide ; renvoie `{ message: "Error", error }` |

**Remarques**

- La regex est échappée via `escapeRegex` pour éviter l'injection de motifs.
- Le tri est `{ date: 1, createdAt: -1 }`.
- Aucun cache HTTP n'est configuré.

---

### 3.2 `POST /api/table` — Détail d'une table

Charge une table par son slug et résout le meneur et les profils des joueurs.

**Corps**

```json
{ "slug": "la-crypte-du-roi-dechu-AbC123xYz9" }
```

**Réponse `200`**

```json
{
  "table": {
    "...": "champs de la table",
    "host": {
      "userId": "674e...",
      "username": "mj_lyon",
      "name": "Camille",
      "image": "avatar-2.png"
    },
    "playerProfiles": [
      {
        "userId": "6750...",
        "username": "joueur1",
        "name": "Alex",
        "image": "avatar-1.png"
      }
    ]
  }
}
```

Si le meneur n'a pas de profil :

```json
"host": { "userId": "674e...", "name": "Meneur de jeu" }
```

Un joueur sans profil est renvoyé sous la forme :

```json
{ "userId": "6750..." }
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `400` | `slug` manquant |
| `404` | Table introuvable |
| `500` | Erreur serveur |

---

### 3.3 `GET /api/profiles` — Lister les profils

**Réponse `200`**

```json
{
  "profiles": [
    {
      "_id": "6751...",
      "userId": "674e...",
      "username": "mj_lyon",
      "name": "Camille",
      "bio": "...",
      "favoriteGames": ["Catan"],
      "experience": "Intermédiaire",
      "image": "avatar-2.png"
    }
  ]
}
```

Avec `?username=mj_lyon`, renvoie un seul profil sous la forme `{ "profile": { ... } }`.

**Erreurs**

| Code | Cas |
| --- | --- |
| `404` | Profil introuvable (avec `username`) |
| `500` | Erreur serveur |

> ⚠️ La route renvoie **tous** les profils sans pagination. Acceptable à petite échelle, à protéger/limiter avant croissance.

---

### 3.4 `GET /api/profile?username=` — Profil par pseudo

Variante historique de la route ci-dessus.

**Réponse `200`**

```json
{ "profile": { "...": "champs du profil" } }
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `400` | `username` manquant |
| `404` | Profil introuvable |
| `500` | Erreur serveur |

> 💡 Cette route chevauche `/api/profiles?username=`. Une consolidation est prévue dans la [roadmap](./roadmap.md).

---

### 3.5 `POST /api/dashboard/check-username` — Disponibilité d'un pseudo

Route **publique** utilisée par le formulaire de profil.

**Corps**

```json
{ "username": "mj_lyon", "userId": "674e..." }
```

`userId` est optionnel : s'il correspond au propriétaire du pseudo, la réponse est `isAvailable: true` (l'utilisateur garde son propre pseudo).

**Réponse `200`**

```json
{ "isAvailable": true }
```

ou

```json
{ "isAvailable": false }
```

ou, pour un pseudo réservé :

```json
{ "isAvailable": false, "reason": "reserved" }
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `400` | `username` manquant |
| `500` | Erreur serveur |

> 🔒 Route non authentifiée et sans rate limiting : elle permet d'énumérer les pseudos existants. Voir [Sécurité](./security.md).

---

## 4. Routes authentifiées

### 4.1 `POST /api/table/register` — Rejoindre/quitter une table

**Corps**

```json
{ "slug": "la-crypte-du-roi-dechu-AbC123xYz9", "action": "join" }
```

`action` vaut `"join"` par défaut ; `"leave"` pour se désinscrire.

**Réponse `200`**

```json
{
  "isRegistered": true,
  "playersCount": 3,
  "maxPlayers": 5,
  "isFull": false
}
```

Pour `leave`, `isRegistered` vaut `false`.

**Erreurs**

| Code | Cas | Message |
| --- | --- | --- |
| `400` | `slug` manquant | `Slug manquant` |
| `400` | Meneur de la table | `Vous êtes le meneur de jeu de cette table.` |
| `400` | Inscriptions fermées | `Les inscriptions sont fermées pour cette table.` |
| `400` | Table complète | `Cette table est complète.` |
| `400` | Déjà inscrit | `Vous êtes déjà inscrit à cette table.` |
| `401` | Non connecté | `Non authentifié` |
| `404` | Table introuvable | `Table introuvable` |
| `500` | Erreur serveur | `Error` |

**Garanties**

- L'ajout est atomique : `findOneAndUpdate` vérifie `status`, l'absence de l'utilisateur et la capacité dans la même opération.
- `$addToSet` évite les doublons.
- Le retrait utilise `$pull` et est idempotent.

---

### 4.2 `GET /api/dashboard/tables` — Mes tables

**Réponse `200`**

```json
{
  "tables": [
    {
      "_id": "674f...",
      "title": "La crypte du roi déchu",
      "slug": "la-crypte-du-roi-dechu-AbC123xYz9",
      "game": "Donjons & Dragons 5e",
      "category": "JDR",
      "date": "2027-01-15T19:00:00.000Z",
      "location": "Lyon",
      "maxPlayers": 5,
      "playersCount": 3,
      "status": "open"
    }
  ]
}
```

Tri : `{ date: 1, createdAt: -1 }`. Aucune pagination.

**Erreurs**

| Code | Cas |
| --- | --- |
| `401` | Non connecté |
| `500` | Erreur serveur |

---

### 4.3 `DELETE /api/dashboard/tables` — Supprimer une table

**Corps**

```json
{ "tableId": "674f..." }
```

**Réponse `200`**

```json
{ "message": "Table supprimée" }
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `401` | Non connecté |
| `404` | Table introuvable ou non possédée |
| `500` | Erreur serveur |

La suppression est filtrée par `userId` : un utilisateur ne peut pas supprimer la table d'un autre.

---

### 4.4 `POST /api/dashboard/table` — Charger une de ses tables

**Corps**

```json
{ "slug": "la-crypte-du-roi-dechu-AbC123xYz9" }
```

**Réponse `200`**

```json
{ "table": { "...": "document complet de la table" } }
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `400` | `slug` manquant |
| `401` | Non connecté |
| `404` | Table introuvable ou non possédée |
| `500` | Erreur serveur |

---

### 4.5 `GET /api/dashboard/registered-tables` — Mes inscriptions

**Réponse `200`**

```json
{
  "tables": [
    {
      "_id": "674f...",
      "title": "La crypte du roi déchu",
      "slug": "la-crypte-du-roi-dechu-AbC123xYz9",
      "game": "Donjons & Dragons 5e",
      "date": "2027-01-15T19:00:00.000Z",
      "location": "Lyon",
      "isOnline": false
    }
  ]
}
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `401` | Non connecté |
| `500` | Erreur serveur |

---

### 4.6 `GET /api/dashboard/profile` — Mon profil

**Réponse `200`**

```json
{ "profile": { "...": "profil" } }
```

Si aucun profil n'existe, `profile` vaut `null` avec un statut `200`.

**Erreurs**

| Code | Cas |
| --- | --- |
| `401` | Non connecté |
| `403` | Session sans `user.id` |
| `500` | Erreur serveur |

---

### 4.7 `POST /api/dashboard/profile` — Enregistrer mon profil

**Corps** (champs libres, voir remarque)

```json
{
  "username": "mj_lyon",
  "name": "Camille",
  "website": "https://exemple.com",
  "bio": "MJ depuis 10 ans...",
  "favoriteGames": ["Catan", "Dixit"],
  "experience": "Intermédiaire",
  "image": "avatar-2.png"
}
```

**Réponse `200`**

```json
{ "profile": { "...": "profil créé ou mis à jour" } }
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `401` | Non connecté |
| `403` | Session sans `user.id` |
| `500` | Erreur serveur |

> ⚠️ **Le corps n'est pas validé par `profileSchema` côté serveur.** Le `userId` est forcé, mais les autres champs sont écrits tels quels. Les pseudos réservés et l'unicité ne sont vérifiés que par le client (`check-username`). Voir [Sécurité](./security.md).

---

### 4.8 `GET /api/dashboard/avatar` — Mon avatar

**Réponse `200`**

```json
{ "avatar": "avatar-2.png" }
```

**Erreurs**

| Code | Cas |
| --- | --- |
| `401` | Non connecté |
| `403` | Session sans `user.id` |
| `404` | Profil introuvable |
| `500` | Erreur serveur |

---

## 5. Authentification

### `GET|POST /api/auth/[...nextauth]`

Handlers générés par `NextAuth` dans `src/app/api/auth/[...nextauth]/route.ts` :

```ts
import { handlers } from "@/lib/auth";
export const { GET, POST } = handlers;
```

Ils gèrent :

- l'envoi du lien magique ;
- le callback de vérification ;
- la session et la déconnexion.

Voir la [configuration d'authentification](./architecture.md#8-authentification-et-autorisation).

---

## 6. Server Actions

### 6.1 `createTable(formData)`

**Fichier :** `src/app/tables/new/actions.ts`  
**Entrée :** `FormData` avec les champs de `createTableSchema` (`title`, `category`, `game`, `description`, `duration`, `location`, `isOnline`, `maxPlayers`, `level`, `status` ; `date`, `contactUrl`, `pollUrl` et `isPrivate` sont optionnels).  
**Comportement :**

1. `auth()` obligatoire ;
2. `connectDB()` ;
3. validation Zod ;
4. cohérence jeu/catégorie (uniquement pour un jeu connu) ;
5. validation de la date si elle est fournie ;
6. création avec `userId`, `slug`, `players: []`.

**Sortie :** aucune valeur ; lève une exception en cas d'erreur. Le client redirige vers `/table-submitted`.

### 6.2 `updateTable(formData)`

**Fichier :** `src/app/dashboard/tables/edit/[slug]/actions.ts`  
**Entrée :** les mêmes champs que `createTable`, plus `_id`.  
**Comportement :**

1. `auth()` obligatoire ;
2. validation Zod ;
3. cohérence jeu/catégorie ;
4. `findOneAndUpdate({ _id, userId })` ;
5. erreur si la table n'existe pas ou n'appartient pas à l'utilisateur.

**Sortie :** aucune valeur ; le client redirige vers `/table-edited`.

> Les Server Actions ne renvoient pas d'objet d'erreur structuré : elles lèvent des exceptions. Les messages sont affichés via Sonner dans `TableForm`.

---

## 7. Exemples `curl`

### Lister les tables JDR à Lyon

```bash
curl -X POST http://localhost:3000/api/tables \
  -H "Content-Type: application/json" \
  -d '{"category":"JDR","location":"Lyon","page":1,"tablesPerPage":8}'
```

### Charger une table

```bash
curl -X POST http://localhost:3000/api/table \
  -H "Content-Type: application/json" \
  -d '{"slug":"la-crypte-du-roi-dechu-AbC123xYz9"}'
```

### S'inscrire (avec cookie de session)

```bash
curl -X POST http://localhost:3000/api/table/register \
  -H "Content-Type: application/json" \
  -H "Cookie: authjs.session-token=..." \
  -d '{"slug":"la-crypte-du-roi-dechu-AbC123xYz9","action":"join"}'
```

> Le nom exact du cookie dépend de l'environnement (`authjs.session-token` en local, `__Secure-authjs.session-token` en HTTPS).

---

## 8. Incohérences et points de vigilance

| Sujet | Détail | Recommandation |
| --- | --- | --- |
| Deux routes de profil | `/api/profile` et `/api/dashboard/profile` font la même chose | Consolider |
| Deux lectures de profil | `/api/profiles?username=` et `/api/profile?username=` | Consolider |
| Validation des profils | Aucune validation Zod serveur | Ajouter `profileSchema.parse` |
| Format d'erreur | `{ error }` vs `{ message, error }` | Standardiser |
| Statut HTTP des erreurs métier | `400` pour « complet », « fermé », « déjà inscrit » | Envisager `409`/`422` |
| Pagination | Absente sur les profils et le dashboard | Ajouter des limites |
| Cache | Aucun en-tête de cache | Ajouter `revalidate`/cache là où pertinent |
| CORS | Non configuré (même origine uniquement) | À garder tel quel sauf besoin d'API publique |
