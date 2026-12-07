# Sécurité et vie privée

> Modèle de sécurité, autorisations, risques connus et conformité RGPD de Roll6.

**Dernière mise à jour :** 7 décembre 2026  
**Version applicable :** `0.1.0`

> Ce document décrit l'état du projet, pas une certification. Les éléments marqués ⚠️ sont des chantiers à traiter avant une ouverture large.

---

## 1. Modèle d'authentification

- **Sans mot de passe** : connexion par lien magique envoyé par e-mail via Nodemailer.
- **NextAuth / Auth.js v5** avec `MongoDBAdapter`.
- **Session** : cookie signé géré par Auth.js (`authjs.session-token`, ou `__Secure-authjs.session-token` en HTTPS).
- **Pages personnalisées** : `/auth/sign-in` et `/auth/verify-request`.
- **Aucun rôle** : tous les utilisateurs connectés ont les mêmes droits de base ; la propriété des ressources est vérifiée par `userId`.

### Conséquences

| Point | Détail |
| --- | --- |
| Dépendance e-mail | Un SMTP indisponible bloque toute connexion |
| Délivrabilité | Les liens peuvent finir en spam ; la page de vérification le mentionne |
| Anti-abus | Aucun rate limiting sur l'envoi de liens ni sur les routes |
| Révocation | La déconnexion supprime la session côté cookie ; les sessions persistées sont gérées par l'adaptateur |

---

## 2. Autorisations

### Mécanisme

1. `proxy.ts` exécute `auth()` et attache la session à la requête.
2. Chaque route handler et Server Action sensible refait `const session = await auth()`.
3. Les requêtes de propriété ajoutent `userId: session.user.id` au filtre Mongo.

> ⚠️ `proxy.ts` **ne bloque pas** les routes à lui seul : il n'y a pas de callback `authorized` ni de `matcher`. Toute nouvelle route doit donc penser à vérifier la session explicitement.

### Matrice

| Action | Public | Connecté non propriétaire | Propriétaire | Admin |
| --- | --- | --- | --- | --- |
| Voir les tables | ✅ | ✅ | ✅ | — |
| Voir un profil | ✅ | ✅ | ✅ | — |
| Créer une table | ❌ | ✅ | — | — |
| Modifier une table | ❌ | ❌ | ✅ | — |
| Supprimer une table | ❌ | ❌ | ✅ | — |
| Rejoindre une table | ❌ | ✅ (sauf meneur) | — | — |
| Quitter une table | ❌ | ✅ | — | — |
| Modifier un profil | ❌ | ❌ | ✅ | — |
| Voir ses inscriptions | ❌ | ✅ | — | — |
| Modérer un contenu | ❌ | ❌ | ❌ | ❌ (non implémenté) |

---

## 3. Protections en place

| Protection | Détail |
| --- | --- |
| Validation des tables | `createTableSchema` (Zod) côté serveur pour créer/modifier |
| Cohérence jeu/catégorie | Vérification via `getGameCategory` |
| Validation de date | `new Date` + `Number.isNaN` |
| Échappement regex | `escapeRegex` dans `/api/tables` |
| Inscription atomique | `findOneAndUpdate` avec `$expr` et `$addToSet` |
| Contrôle de propriété | `userId` dans les filtres d'édition/suppression |
| Pseudos réservés | `isUsernameReserved` (côté client + route `check-username`) |
| Secrets | Variables d'environnement, `.env*` ignoré par Git, `.env.template` versionné sans secret réel |
| Markdown | `react-markdown` sans `rehype-raw` : le HTML brut n'est pas interprété |
| Analytics | Plausible, sans cookie publicitaire |

---

## 4. Risques et écarts connus

### 🔴 P0 — À corriger avant ouverture large

#### 4.1 Absence de validation serveur des profils

Les routes `POST /api/profile` et `POST /api/dashboard/profile` enregistrent le JSON reçu :

```ts
const profile = await Profile.findOneAndUpdate(
  { userId },
  { ...body, userId },
  { new: true, upsert: true, setDefaultsOnInsert: true },
);
```

Le `userId` est bien forcé, mais :

- aucun `profileSchema.parse(body)` n'est exécuté ;
- les champs ne sont pas limités à une liste blanche ;
- les pseudos réservés et l'unicité ne sont pas vérifiés côté serveur ;
- un client peut envoyer `username` déjà utilisé ou réservé en contournant l'UI.

**Recommandation :** parser avec `profileSchema`, vérifier `isUsernameReserved`, vérifier l'unicité et n'écrire que les champs attendus.

#### 4.2 Unicité du pseudo non garantie en base

`profiles.username` n'a pas d'index unique. Deux vérifications concurrentes peuvent créer deux profils avec le même pseudo, ce qui casse les URLs `/u/[username]` et la résolution des profils sur les tables.

**Recommandation :** index unique sur `username` (idéalement insensible à la casse) et sur `userId`, après nettoyage des doublons.

#### 4.3 Pas de rate limiting

Routes concernées :

- envoi de lien magique (Auth.js) ;
- `POST /api/dashboard/check-username` (énumération de pseudos) ;
- création de tables et inscriptions (spam) ;
- lectures publiques.

**Recommandation :** limiter par IP et par utilisateur, avec un stockage adapté (Upstash Redis, MongoDB TTL, ou service de rate limiting de l'hébergeur).

### 🟠 P1 — À planifier

| Risque | Détail | Recommandation |
| --- | --- | --- |
| Énumération de pseudos | `check-username` public et sans limite | Auth optionnelle, rate limit, réponse générique |
| Fuite d'erreurs internes | `/api/tables` renvoie `error` brut | Logger côté serveur, renvoyer un message générique |
| Absence de CSRF explicite | Les Server Actions et cookies SameSite protègent en grande partie | Vérifier `SameSite`, ajouter des protections si API publique |
| Pas de headers de sécurité | Aucune CSP, HSTS, `X-Frame-Options` configurés | Ajouter dans `next.config.ts` ou le proxy |
| Pas de modération | Aucun signalement, aucun rôle admin | Ajouter signalement + console d'administration |
| Pas de suppression de compte | Les données personnelles restent | Implémenter l'effacement et l'export RGPD |
| Pas de journal d'audit | Aucune trace des actions sensibles | Logger les suppressions, modifications de profil, accès admin |
| Liens externes | `contactUrl` et `website` peuvent pointer n'importe où | Avertir l'utilisateur, envisager une liste de domaines |
| Dépendances beta | NextAuth v5 est en beta | Surveiller les avis, verrouiller les versions, tester les montées |

### 🟡 P2 — Améliorations

- Valider la taille et le type des contenus (description, bio) côté serveur — partiellement fait pour les tables.
- Normaliser les URL (`website`, `contactUrl`) et bloquer les schémas dangereux (`javascript:`).
- Ajouter un CAPTCHA ou une preuve de travail sur la connexion si le spam devient un problème.
- Chiffrer les données sensibles au repos si l'hébergement ne le fait pas.
- Configurer des sauvegardes MongoDB et tester la restauration.
- Mettre en place des alertes sur les erreurs 5xx.

---

## 5. Données personnelles (RGPD)

### Données collectées

| Donnée | Collection | Finalité | Base légale indicative |
| --- | --- | --- | --- |
| E-mail | `users` | Authentification, contact | Exécution du contrat |
| Nom (optionnel) | `users`, `profiles` | Affichage public | Consentement / contrat |
| Pseudo | `profiles` | Identification publique | Contrat |
| Bio, site web, jeux préférés, expérience, avatar | `profiles` | Profil public | Consentement |
| Tables créées et inscriptions | `tables` | Fonctionnement du service | Contrat |
| Données de session et jetons | Auth.js | Sécurité | Intérêt légitime |
| Statistiques agrégées | Plausible | Mesure d'audience | Intérêt légitime (sans cookie) |

### Points de conformité

| Exigence | État |
| --- | --- |
| Pages légales (CGU, confidentialité) | ✅ Présentes (`/tos`, `/privacy-policy`) |
| Information sur les cookies | ⚠️ À vérifier dans la politique de confidentialité |
| Consentement analytics | ✅ Plausible sans cookie, à confirmer selon la configuration |
| Droit d'accès | ⚠️ Non outillé (pas d'export) |
| Droit de rectification | ✅ Via `/dashboard/profile` |
| Droit à l'effacement | ⚠️ Non outillé (pas de suppression de compte) |
| Portabilité | ⚠️ Non outillé |
| Durée de conservation | ⚠️ Non documentée |
| Registre des traitements | ⚠️ À créer si l'activité le requiert |
| Sous-traitants | ⚠️ Hébergeur, MongoDB Atlas, SMTP, Plausible à documenter |

### Recommandations RGPD

1. Ajouter une page « Mon compte » avec export JSON des données et suppression du compte.
2. Définir une politique de conservation (ex. suppression des tables passées après X mois, anonymisation des comptes inactifs).
3. Documenter les sous-traitants et leurs localisations.
4. Vérifier la base légale de chaque traitement et mettre à jour la politique de confidentialité.
5. Prévoir un processus de réponse aux demandes d'accès/effacement.

---

## 6. Secrets et configuration

### Variables sensibles

| Variable | Sensibilité | Remarque |
| --- | --- | --- |
| `MONGODB_URI` | 🔒 Critique | Contient les identifiants de la base |
| `AUTH_SECRET` | 🔒 Critique | Signature des sessions ; doit être long et aléatoire en production |
| `EMAIL_SERVER` | 🔒 Critique | Identifiants SMTP |
| `EMAIL_FROM` | ⚠️ | Adresse d'envoi, à aligner avec le domaine |
| `NEXTAUTH_URL` / `AUTH_URL` | ⚠️ | URL canonique ; doit être HTTPS en production |

### Bonnes pratiques

- Ne jamais committer `.env.local`.
- Utiliser des secrets différents par environnement.
- Faire tourner `AUTH_SECRET` et les identifiants SMTP en cas de fuite.
- Restreindre l'accès à la base par IP et utiliser un utilisateur MongoDB dédié avec le minimum de droits.
- Activer TLS pour MongoDB et SMTP.

---

## 7. Checklist sécurité avant release

### Bloquant

- [ ] Validation serveur de tous les profils avec `profileSchema`
- [ ] Vérification serveur des pseudos réservés et uniques
- [ ] Index unique `profiles.userId` et `profiles.username`
- [ ] Rate limiting sur la connexion et `check-username`
- [ ] Messages d'erreur génériques côté client, logs détaillés côté serveur
- [ ] Headers de sécurité (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`)
- [ ] Suppression de compte et export de données
- [ ] Sauvegardes MongoDB testées

### Recommandé

- [ ] Rôles et modération
- [ ] Journal d'audit
- [ ] Alerting 5xx et erreurs d'authentification
- [ ] Test de pénétration léger ou revue de sécurité externe
- [ ] Politique de conservation documentée
- [ ] Registre des sous-traitants
- [ ] Procédure d'incident (contact, délais, communication)

---

## 8. Signaler une vulnérabilité

En l'absence de politique de divulgation formalisée, ouvrir une issue privée ou contacter le mainteneur via le dépôt GitHub. Ne pas publier de détail exploitable avant correction.

Voir aussi : [Architecture](./architecture.md), [API](./api.md), [Feuille de route](./roadmap.md).
