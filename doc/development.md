# Développement

> Guide pratique pour installer, comprendre, modifier et déployer Roll6.

**Dernière mise à jour :** 7 décembre 2026  
**Version applicable :** `0.1.0`

---

## 1. Prérequis

| Outil | Version minimale | Remarque |
| --- | --- | --- |
| Node.js | `20.9.0` | Imposé par Next.js 16 (`engines.node`) |
| npm | Version fournie avec Node | Le dépôt utilise `package-lock.json` |
| MongoDB | 6.x conseillé | Local, Docker ou MongoDB Atlas |
| Serveur SMTP | — | Nécessaire pour les liens magiques (Mailpit, Mailtrap, Resend, etc.) |

> Le `README.md` racine mentionne encore Node.js 18 et Next.js 15. La source de vérité est `package.json` : **Next.js 16.5.0** et **Node.js >= 20.9.0**.

---

## 2. Installation

```bash
git clone https://github.com/nazimboudeffa/roll6.git
cd roll6
npm install
```

Créer `.env.local` à partir de `.env.template` :

```env
MONGODB_URI=mongodb://localhost:27017/tableetdes
NEXTAUTH_URL=http://localhost:3000
AUTH_SECRET=super_secret
EMAIL_SERVER=smtp://<username>:<password>@<smtp-host>:<port>
EMAIL_FROM=youremail@example.com
```

Puis :

```bash
npm run dev
```

Ouvrir <http://localhost:3000>.

### Démarrer une base locale avec Docker (optionnel)

```bash
docker run --name roll6-mongo -p 27017:27017 -d mongo:7
```

### Tester les e-mails en local

- **Mailpit** : interface web + SMTP local, pratique pour voir les liens magiques.
- **Mailtrap** : boîte de réception de test.
- **Resend** ou autre fournisseur : utile pour tester la délivrabilité réelle.

Exemple avec Mailpit (SMTP sur `1025`, interface sur `8025`) :

```env
EMAIL_SERVER=smtp://localhost:1025
EMAIL_FROM=roll6@localhost
```

---

## 3. Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement Next.js (Turbopack selon la configuration Next 16) |
| `npm run build` | Build de production |
| `npm start` | Démarre le build de production |
| `npm run lint` | ESLint sur tout le dépôt |

### Vérifications recommandées avant commit

```bash
npm run lint
npx tsc --noEmit
npm run build
```

> Il n'y a pas encore de script `typecheck` ni `test` dans `package.json`. Voir la [roadmap](./roadmap.md).

---

## 4. Conventions du projet

### Langue

- **Code** : anglais (noms de variables, fonctions, routes, composants).
- **Interface et documentation** : français.
- **Messages d'erreur API** : français, car affichés à l'utilisateur.

### TypeScript

- Mode `strict` activé.
- Alias `@/*` → `src/*`.
- Éviter `any` ; préférer les types inférés par Zod (`z.infer`) ou les types de `src/lib/types`.
- Les `params` des pages dynamiques sont des Promises : `const { slug } = await params`.

### Frontière client / serveur

- Les composants sont **serveur par défaut**. Ajouter `"use client"` uniquement si le composant utilise un état, un effet, un événement ou un hook navigateur.
- Ne jamais importer un module serveur (Mongoose, `auth`) dans un composant client.
- Les lectures client passent par `fetch('/api/...')`.

### Validation

- Définir les schémas dans `src/lib/validations.ts`.
- Réutiliser le même schéma côté client (React Hook Form) et côté serveur.
- Toute mutation doit valider ses entrées avant d'écrire en base.

### Données

- Toujours appeler `connectDB()` avant une requête Mongoose.
- Filtrer par `userId` pour toute ressource possédée.
- Utiliser des requêtes atomiques (`findOneAndUpdate` avec conditions) pour les opérations sensibles à la concurrence.

### UI

- Utiliser les primitives de `src/components/ui`.
- Réutiliser `formatTableDate`, `formatDuration`, `formatMoney`, `truncateText` de `src/lib/helpers.ts`.
- Utiliser `cn()` de `src/lib/utils.ts` pour composer des classes.
- Respecter la palette et les espacements décrits dans [Design](./design.md).

### Git

- Branches : `feature/...`, `fix/...`, `docs/...`.
- Commits observés dans l'historique : `feat: ...`, `fix: ...`, parfois en français.
- Garder un commit par intention ; ne pas mélanger refactor et fonctionnalité.

---

## 5. Recettes

### 5.1 Ajouter un jeu au catalogue

Fichier : `src/lib/games.ts`

```ts
export const games: GameOption[] = [
  // ...
  { name: "Mon nouveau jeu", category: "Jeu de société" },
];
```

Le jeu apparaît automatiquement dans le formulaire de table, les filtres et `GamesInput`. La validation `createTableSchema` vérifie que le jeu existe dans cette liste.

### 5.2 Ajouter un niveau ou un statut

Fichier : `src/lib/table-options.ts`

1. Ajouter la valeur au tableau (`tableLevels`, `tableStatuses`).
2. Mettre à jour le libellé (`tableStatusLabels`).
3. Mettre à jour les `enum` Zod dans `src/lib/validations.ts`.
4. Mettre à jour les libellés d'UI dans `TablePage`, `TableListItem` et `MyTables` si nécessaire.
5. Mettre à jour le schéma Mongoose si la contrainte d'enum doit être renforcée.

### 5.3 Ajouter une page

```text
src/app/ma-route/page.tsx
```

- Par défaut : composant serveur.
- Pour un formulaire ou un état : ajouter `"use client"`.
- Pour une route dynamique : `params` est une Promise.

```tsx
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <div>{slug}</div>;
}
```

### 5.4 Ajouter une route API

```ts
// src/app/api/ma-route/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/config-db";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    // valider avec Zod, filtrer par userId, etc.

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}
```

Checklist :

- [ ] Vérification de session si nécessaire
- [ ] `connectDB()`
- [ ] Validation Zod
- [ ] Filtre `userId` pour les ressources possédées
- [ ] Gestion d'erreur sans fuite d'information
- [ ] Mise à jour de `doc/api.md`

### 5.5 Ajouter un composant shadcn/ui

```bash
npx shadcn@latest add dialog
```

Le composant est ajouté dans `src/components/ui/`. Vérifier les imports et le style `new-york` défini dans `components.json`.

### 5.6 Ajouter un avatar

1. Ajouter l'image dans `src/assets/`.
2. L'importer dans `src/lib/avatars.ts`.
3. L'ajouter à `randomImages` avec un `source` stable (nom de fichier).
4. La valeur stockée en base est le `source`, pas l'URL.

### 5.7 Mettre à jour les villes

- Les données brutes sont dans `src/lib/cities-list.ts` (source : datahub.io, world-cities).
- `src/lib/cities.ts` déduplique et trie les noms.
- `CityInput` charge ce module **paresseusement** au premier focus pour ne pas alourdir le bundle initial.

### 5.8 Ajouter une variable d'environnement

1. L'ajouter à `.env.template` avec une valeur d'exemple.
2. L'ajouter à `.env.local` en local.
3. La documenter dans ce guide et, si sensible, dans [Sécurité](./security.md).
4. La configurer sur l'hébergement.

---

## 6. Tests

### État actuel

Aucun framework de test n'est installé. Les scripts `lint` et `build` sont les seuls garde-fous automatiques.

### Cible proposée

| Niveau | Outil | Candidats |
| --- | --- | --- |
| Unitaire | Vitest | `validations.ts`, `helpers.ts`, `games.ts`, `table-options.ts` |
| Composants | Vitest + Testing Library | `TableForm`, `TableFilterSidebar`, `GamesInput` |
| API / intégration | Vitest + MongoDB Memory Server | `/api/tables`, `/api/table/register`, profils |
| E2E | Playwright | Connexion, création de table, inscription, édition, suppression |

### Exemples de cas à couvrir en priorité

- Une table complète refuse une inscription.
- Une table fermée refuse une inscription.
- Le meneur ne peut pas s'inscrire à sa propre table.
- La double inscription est idempotente.
- Un utilisateur ne peut pas modifier/supprimer la table d'un autre.
- La validation Zod rejette un jeu hors catalogue.
- Le slug est unique.
- Un pseudo réservé est refusé côté serveur.
- Les dates passées sont exclues de la liste publique.

---

## 7. Déploiement

### Cible actuelle

Le projet est prévu pour **Vercel** (ou tout hôte Node.js compatible Next.js). Le domaine `roll6.net` est référencé dans les métadonnées et le script Plausible.

### Étapes

1. Créer une base MongoDB (Atlas conseillé) et récupérer l'URI.
2. Configurer un fournisseur SMTP avec un domaine vérifié (SPF, DKIM, DMARC).
3. Définir les variables d'environnement de production :
   - `MONGODB_URI`
   - `NEXTAUTH_URL` / `AUTH_URL` avec l'URL HTTPS
   - `AUTH_SECRET` long et aléatoire
   - `EMAIL_SERVER`
   - `EMAIL_FROM`
4. Déployer (`vercel` ou connexion Git).
5. Vérifier :
   - connexion par lien magique ;
   - création de table ;
   - inscription/désinscription ;
   - affichage des profils ;
   - analytics Plausible.
6. Créer les index MongoDB (voir [Modèle de données](./data-model.md#7-index)).

### Après déploiement

- [ ] Sauvegardes automatiques MongoDB activées
- [ ] Alertes d'erreur 5xx
- [ ] Rotation des secrets
- [ ] Vérification HTTPS et cookies `Secure`
- [ ] Test des liens magiques sur plusieurs fournisseurs e-mail
- [ ] Vérification des pages légales et de la politique de confidentialité

---

## 8. Dépannage

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| `Invalid/Missing environment variable: "MONGODB_URI"` | `.env.local` absent ou variable vide | Créer/renseigner `.env.local`, redémarrer `npm run dev` |
| Connexion impossible, pas d'e-mail | SMTP mal configuré ou bloqué | Tester avec Mailpit/Mailtrap, vérifier `EMAIL_SERVER` |
| Lien magique invalide/expiré | Token expiré ou URL différente | Vérifier `NEXTAUTH_URL`/`AUTH_URL` et l'heure système |
| `params` est une Promise | Next.js 16 | `await params` dans les pages dynamiques |
| Erreur 500 au démarrage liée au middleware | Ancien `middleware.ts` | Le projet utilise `proxy.ts` (voir architecture) |
| `MongooseError: Operation buffering timed out` | MongoDB non connecté | Vérifier l'URI, le réseau, les IP autorisées |
| Doublons de pseudos | Absence d'index unique | Nettoyer puis créer l'index unique |
| Avatar non affiché | Valeur `image` inconnue | Utiliser un `source` de `src/lib/avatars.ts` |
| Ville non suggérée | Module non chargé ou moins de 2 caractères | Focus sur le champ, saisir au moins 2 caractères |
| Build échoue sur TypeScript | Type manquant ou `any` implicite | Corriger, relancer `npx tsc --noEmit` |

### Logs utiles

- Next.js affiche les erreurs de route handler dans le terminal.
- `console.error` est utilisé dans la plupart des routes.
- Les erreurs MongoDB sont préfixées par « Erreur de connexion à MongoDB » dans `config-db.ts`.

---

## 9. Documentation

- La documentation est dans `doc/`.
- Mettre à jour le document concerné dans la même branche que le changement de code.
- Pour les changements d'architecture, mettre à jour `architecture.md` et, si nécessaire, la roadmap.
- Pour les nouvelles routes, mettre à jour `api.md`.
- Pour les nouveaux composants ou écrans, mettre à jour `design.md`.
- Pour les changements de schéma, mettre à jour `data-model.md`.

Voir [Documentation](./README.md) pour l'index complet.
