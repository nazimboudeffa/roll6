# Feuille de route

> Vision produit, versions à venir, priorités et critères de sortie de Roll6.

**Dernière mise à jour :** 7 décembre 2026  
**Version actuelle :** `0.1.0`

> Les horizons sont **indicatifs** et non contractuels. L'ordre des versions peut évoluer selon les retours utilisateurs, les contraintes techniques et les opportunités. Une version ne sort que si ses critères de sortie sont remplis.

---

## 1. Vision

> **Permettre à quiconque de trouver ou de proposer une table de jeu près de chez soi, en quelques minutes, en toute confiance.**

Roll6 doit devenir le point de rencontre simple entre :

- les **meneurs de jeu** qui veulent remplir leurs tables sans gérer un tableau Excel ou un fil Discord ;
- les **joueurs** qui cherchent une partie adaptée à leur niveau, leur ville et leurs disponibilités ;
- les **communautés** (associations, boutiques, clubs) qui veulent donner de la visibilité à leurs tables.

### North Star Metric

**Nombre de tables ouvertes ayant accueilli au moins un joueur par semaine.**

### Métriques secondaires

| Métrique | Définition | Objectif initial |
| --- | --- | --- |
| Activation | % de nouveaux utilisateurs qui créent ou rejoignent une table sous 7 jours | > 30 % |
| Taux de remplissage | Joueurs inscrits / places disponibles sur les tables ouvertes | > 60 % |
| Rétention MJ | % de meneurs qui republient une table sous 60 jours | > 25 % |
| Délai de première inscription | Temps entre publication et première inscription | < 72 h |
| Taux d'erreur | Requêtes API en 5xx | < 0,5 % |

---

## 2. Comment lire cette feuille de route

### Priorités

| Priorité | Signification |
| --- | --- |
| **P0** | Bloquant : sécurité, intégrité des données, impossibilité d'utiliser le produit |
| **P1** | Important : impact direct sur l'expérience ou la croissance |
| **P2** | Utile : confort, polish, optimisation |
| **P3** | Idée : à arbitrer plus tard |

### Effort

| Taille | Ordre de grandeur |
| --- | --- |
| S | Quelques heures à 1 jour |
| M | 2 à 5 jours |
| L | 1 à 2 semaines |
| XL | Plus de 2 semaines, à découper |

### Statuts

✅ livré · 🚧 en cours · 📋 planifié · 💡 idée

---

## 3. Vue d'ensemble des versions

| Version | Nom de code | Objectif principal | Horizon indicatif | Statut |
| --- | --- | --- | --- | --- |
| `0.1.0` | Première table | Publier, découvrir et rejoindre une table | Livré | ✅ |
| `0.2.0` | Fondations | Fiabiliser, sécuriser et tester l'existant | T1 2027 | 📋 |
| `0.3.0` | Cycle de vie | Notifier, rappeler et gérer les imprévus | T1–T2 2027 | 📋 |
| `0.4.0` | Expérience meneur | Donner de vrais outils aux MJ | T2 2027 | 📋 |
| `0.5.0` | Découverte | Trouver la bonne table plus facilement | T3 2027 | 📋 |
| `0.6.0` | Confiance | Modération, rôles et administration | T3–T4 2027 | 📋 |
| `1.0.0` | Production ready | Stabilité, conformité, observabilité | T4 2027 | 📋 |
| `1.x` | Au-delà | Communauté, mobilité, international | 2028+ | 💡 |

```text
0.1.0 ──► 0.2.0 ──► 0.3.0 ──► 0.4.0 ──► 0.5.0 ──► 0.6.0 ──► 1.0.0
livré     qualité   lifecycle   MJ        découverte  confiance   stable
```

---

## 4. `0.1.0` — Première table ✅

### Fonctionnalités livrées

- [x] Authentification sans mot de passe par lien magique e-mail
- [x] Catalogue mixte JDR / jeux de société
- [x] Création, édition et suppression de tables
- [x] Liste publique filtrable (titre, catégorie, jeu, lieu) et paginée
- [x] Inscription et désinscription atomiques
- [x] Gestion des places restantes et des statuts (ouverte, fermée, brouillon)
- [x] Profils publics (bio, jeux préférés, expérience, avatar)
- [x] Tableau de bord « mes tables » et « mes inscriptions »
- [x] Autocomplétion des villes
- [x] Pages légales (CGU, confidentialité)
- [x] Analytics Plausible
- [x] Interface responsive en français

### Dette connue à reprendre en `0.2.0`

- Absence de tests et de CI
- Validation serveur incomplète des profils
- Index MongoDB manquants
- Routes de profil redondantes
- Gestion d'erreurs UI limitée
- Documentation racine obsolète (Node 18 / Next 15)

---

## 5. `0.2.0` — Fondations 📋

> **Objectif : rendre l'existant fiable, testable et sûr avant d'ajouter des fonctionnalités.**

### Qualité et outillage

- [ ] Ajouter Vitest et les premiers tests unitaires (`validations`, `helpers`, `games`) — **P0**, M
- [ ] Ajouter MongoDB Memory Server pour les tests d'intégration API — **P0**, M
- [ ] Ajouter Playwright pour 5 parcours critiques — **P1**, L
- [ ] Créer un workflow GitHub Actions : `lint`, `tsc --noEmit`, `test`, `build` — **P0**, S
- [ ] Ajouter les scripts `typecheck` et `test` dans `package.json` — **P0**, S
- [ ] Configurer la couverture de tests avec un seuil initial modeste — **P2**, S

### Sécurité et intégrité

- [ ] Valider `profileSchema` côté serveur avec une liste blanche de champs — **P0**, S
- [ ] Vérifier côté serveur les pseudos réservés et l'unicité — **P0**, S
- [ ] Créer les index `profiles.userId` et `profiles.username` uniques — **P0**, S
- [ ] Ajouter un rate limiting sur la connexion et `check-username` — **P0**, M
- [ ] Ajouter les headers de sécurité (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`) — **P1**, S
- [ ] Ne plus exposer les erreurs internes dans les réponses API — **P1**, S
- [ ] Documenter la politique de conservation des données — **P1**, S

### Expérience et robustesse

- [ ] Ajouter `error.tsx`, `not-found.tsx` et des états de chargement (`loading.tsx`) — **P1**, S
- [ ] Remplacer les `alert()`/`confirm()` par des dialogues accessibles — **P1**, M
- [ ] Ajouter des squelettes de chargement sur les listes — **P1**, S
- [ ] Corriger la typographie (Geist partout) et uniformiser les largeurs — **P2**, S
- [ ] Brancher le mode sombre avec `next-themes` — **P2**, M
- [ ] Améliorer le focus clavier et les `aria-label` — **P1**, M

### Découverte et SEO

- [ ] Ajouter `metadata` par page (titre, description, Open Graph) — **P1**, S
- [ ] Ajouter `sitemap.ts` et `robots.ts` — **P1**, S
- [ ] Rendre les pages détail table/profil indexables (Server Components ou données initiales) — **P1**, L

### Documentation

- [ ] Mettre à jour le `README.md` racine (Next 16, Node >= 20.9, lien vers `doc/`) — **P0**, S
- [ ] Documenter les variables d'environnement et le déploiement — **P1**, S
- [ ] Ajouter un guide de contribution (`CONTRIBUTING.md`) — **P2**, S

### Critères de sortie

- [ ] `npm run lint`, `npx tsc --noEmit`, `npm test` et `npm run build` passent en CI
- [ ] Les parcours connexion → création → inscription → désinscription sont couverts par un test E2E
- [ ] Aucun risque P0 de la [checklist sécurité](./security.md#7-checklist-sécurité-avant-release) ne reste ouvert
- [ ] Les index MongoDB sont créés en production
- [ ] La documentation reflète l'état réel du code

---

## 6. `0.3.0` — Cycle de vie des tables 📋

> **Objectif : réduire les absences, les oublis et la charge mentale des organisateurs.**

### Notifications e-mail

- [ ] Confirmer l'inscription à une table — **P0**, M
- [ ] Confirmer la désinscription — **P1**, S
- [ ] Notifier le meneur à chaque nouvelle inscription — **P0**, M
- [ ] Prévenir les joueurs si la table est modifiée ou annulée — **P0**, M
- [ ] Envoyer un rappel 24 h avant la partie — **P1**, M
- [ ] Permettre de se désabonner des rappels — **P2**, S

### Gestion des imprévus

- [ ] Annuler une table avec motif et notification — **P1**, M
- [ ] Liste d'attente automatique quand la table est complète — **P1**, L
- [ ] Promotion automatique du premier joueur en liste d'attente — **P1**, M
- [ ] Délai de grâce / confirmation de présence — **P2**, M
- [ ] Historique des tables passées pour le MJ et les joueurs — **P2**, S

### Calendrier et fuseaux

- [ ] Générer un fichier `.ics` par table — **P1**, S
- [ ] Ajouter un bouton « Ajouter au calendrier » (Google, Apple, Outlook) — **P2**, S
- [ ] Stocker et afficher le fuseau horaire de la table — **P2**, M
- [ ] Afficher les dates dans le fuseau du visiteur — **P2**, M

### Critères de sortie

- [ ] Un joueur reçoit un e-mail de confirmation et un rappel
- [ ] Un MJ est notifié des inscriptions et des désinscriptions
- [ ] L'annulation notifie tous les inscrits
- [ ] La liste d'attente fonctionne sans dépassement de capacité
- [ ] Aucun e-mail n'est envoyé sans consentement ou base légale claire

---

## 7. `0.4.0` — Expérience meneur 📋

> **Objectif : faire de Roll6 l'outil de référence du MJ, pas seulement une annonce.**

### Gestion des participants

- [ ] Vue détaillée des inscrits (profil, date d'inscription) — **P1**, S
- [ ] Retirer un joueur avec notification — **P1**, M
- [ ] Valider les inscriptions (mode « sur approbation ») — **P2**, L
- [ ] Marquer une table comme complète manuellement — **P2**, S

### Formats de table

- [ ] Tables privées accessibles par lien d'invitation — **P1**, M
- [ ] Tables récurrentes / campagnes (plusieurs séances) — **P1**, L
- [ ] Dupliquer une table — **P1**, S
- [ ] Modèles de table réutilisables — **P2**, M
- [ ] Gestion des sessions et de la progression de campagne — **P3**, L

### Pilotage

- [ ] Statistiques MJ : vues, inscriptions, taux de remplissage — **P1**, M
- [ ] Aperçu Markdown dans le formulaire de description — **P2**, S
- [ ] Brouillons réellement privés et publication programmée — **P2**, M
- [ ] Import/export de ses tables — **P3**, S

### Critères de sortie

- [ ] Un MJ peut gérer ses participants sans support
- [ ] Les tables privées ne fuient pas dans la liste publique
- [ ] Une campagne peut être créée et suivie sur plusieurs séances
- [ ] Les statistiques sont cohérentes avec la base

---

## 8. `0.5.0` — Découverte et communauté 📋

> **Objectif : aider chaque joueur à trouver la table qui lui correspond, près de chez lui.**

### Recherche et géographie

- [ ] Normalisation des villes (référentiel unique) — **P1**, M
- [ ] Recherche par distance (« autour de moi ») avec géocodage — **P1**, L
- [ ] Carte des tables — **P2**, L
- [ ] Filtres avancés : niveau, prix, durée, jour de la semaine, places restantes — **P1**, M
- [ ] Tri pertinence / date / distance — **P1**, S
- [ ] Recherche plein texte MongoDB ou moteur dédié — **P2**, L

### Profils et confiance

- [ ] Badges d'activité (première table, MJ régulier, etc.) — **P2**, M
- [ ] Historique public des tables animées/jouées — **P2**, M
- [ ] Avis ou recommandations après une partie — **P3**, L
- [ ] Liens vers Discord / réseaux sociaux vérifiés — **P3**, M

### Communauté

- [ ] Page « prochaines tables » sur l'accueil avec de vraies données — **P1**, S
- [ ] Partage social optimisé (Open Graph dynamique par table) — **P1**, M
- [ ] Suivre un MJ ou un jeu — **P3**, L
- [ ] Messagerie interne ou intégration Discord — **P3**, XL

### Critères de sortie

- [ ] Un visiteur trouve une table à moins de 30 km en moins de 2 minutes
- [ ] Les résultats sont pertinents et paginés
- [ ] Les pages tables/profils sont partageables avec un aperçu correct
- [ ] La recherche reste performante avec plusieurs milliers de tables

---

## 9. `0.6.0` — Confiance et administration 📋

> **Objectif : pouvoir ouvrir la plateforme à une audience large sans perdre le contrôle.**

### Modération

- [ ] Signalement de table ou de profil — **P0**, M
- [ ] File de modération avec statut — **P0**, L
- [ ] Masquage / suspension d'un contenu — **P0**, M
- [ ] Motifs de signalement normalisés — **P1**, S
- [ ] Journal d'audit des actions de modération — **P1**, M

### Rôles et administration

- [ ] Rôle `admin` et `moderator` — **P0**, M
- [ ] Console d'administration (tables, profils, signalements) — **P0**, XL
- [ ] Recherche et filtres dans la console — **P1**, M
- [ ] Statistiques globales (tables, inscriptions, utilisateurs actifs) — **P1**, M
- [ ] Actions en masse (fermer, masquer) — **P2**, M

### Anti-abus

- [ ] Détection de contenu spam (mots-clés, liens répétés) — **P1**, M
- [ ] Limites de création de tables par utilisateur — **P1**, S
- [ ] Vérification d'e-mail renforcée si nécessaire — **P2**, M

### Critères de sortie

- [ ] Un signalement est traité en moins de 48 h
- [ ] Les actions de modération sont tracées
- [ ] Un administrateur peut suspendre un compte sans passer par la base
- [ ] Aucun accès admin n'est possible sans rôle explicite

---

## 10. `1.0.0` — Production ready 📋

> **Objectif : une version stable, conforme, observable et documentée, que l'on peut recommander sereinement.**

### Conformité et vie privée

- [ ] Export des données personnelles (JSON) — **P0**, M
- [ ] Suppression de compte avec anonymisation des tables passées — **P0**, L
- [ ] Politique de conservation appliquée automatiquement — **P0**, M
- [ ] Registre des sous-traitants et des traitements — **P1**, S
- [ ] Bandeau/cookie policy si de nouveaux traceurs sont ajoutés — **P1**, S

### Fiabilité et exploitation

- [ ] Sauvegardes MongoDB automatiques et test de restauration — **P0**, M
- [ ] Observabilité : logs structurés, traces d'erreurs, alerting — **P0**, L
- [ ] Budgets de performance (LCP, CLS, INP) suivis — **P1**, M
- [ ] Tests E2E sur les parcours critiques — **P0**, L
- [ ] Revue de sécurité externe ou audit léger — **P1**, L
- [ ] Procédure d'incident et de communication — **P1**, S

### Produit

- [ ] Toutes les fonctionnalités `0.2` à `0.6` stabilisées — **P0**
- [ ] Accessibilité : audit et corrections (WCAG 2.1 AA visé) — **P1**, L
- [ ] Documentation complète et à jour — **P1**, M
- [ ] Parcours de première utilisation guidé (onboarding) — **P1**, M
- [ ] Page d'état / maintenance — **P2**, S

### Critères de sortie

- [ ] Zéro risque P0 ouvert dans la [checklist sécurité](./security.md#7-checklist-sécurité-avant-release)
- [ ] Disponibilité > 99,5 % sur 30 jours
- [ ] Temps de réponse API p95 < 500 ms
- [ ] Aucune donnée personnelle orpheline après suppression de compte
- [ ] Un nouvel utilisateur peut s'inscrire, créer/rejoindre une table et recevoir un rappel sans aide
- [ ] La documentation permet à un nouveau développeur de lancer le projet en moins de 30 minutes

---

## 11. Après `1.0` — Idées 💡

| Idée | Valeur | Complexité |
| --- | --- | --- |
| Application mobile (React Native / Expo) | Notifications push, usage en mobilité | XL |
| PWA installable et hors ligne | Friction réduite | M |
| Internationalisation (anglais, espagnol) | Ouverture européenne | L |
| API publique / intégrations Discord | Écosystème | L |
| Comptes organisateurs (associations, boutiques) | Multi-tables, page vitrine | L |
| Paiement en ligne des places | Monétisation, sécurisation | XL |
| Recommandations personnalisées | Découverte | L |
| Modèle freemium / dons | Soutenabilité | M |
| Import de campagnes (Donjons & Dragons Beyond, etc.) | Confort MJ | L |
| Synchronisation calendrier bidirectionnelle | Automatisation | L |

> Ces idées ne sont pas planifiées. Elles seront arbitrées après `1.0` en fonction des métriques et des retours.

---

## 12. Backlog transverse

### Dette technique

| Élément | Priorité | Version cible |
| --- | --- | --- |
| Centraliser la validation et les erreurs API | P0 | `0.2.0` |
| Unifier les routes de profil | P1 | `0.2.0` |
| Unifier les clients MongoDB | P2 | `0.4.0` |
| Extraire une couche services | P1 | `0.2.0` / `0.3.0` |
| Supprimer les redirections `/jobs` après migration | P2 | `0.5.0` |
| Nettoyer les helpers inutilisés (`formatMoney` multi-devises, assets) | P3 | `1.0.0` |
| Renommer la base `tableetdes` si migration | P2 | `1.0.0` |

### Performance

| Élément | Priorité | Version cible |
| --- | --- | --- |
| Passer les lectures publiques en Server Components ou cache | P1 | `0.2.0` |
| Paginer profils et dashboard | P1 | `0.3.0` |
| Index MongoDB | P0 | `0.2.0` |
| Optimiser les images (formats, tailles) | P2 | `0.5.0` |
| Réduire le bundle client (dépendances lourdes) | P2 | `0.6.0` |

### Accessibilité

| Élément | Priorité | Version cible |
| --- | --- | --- |
| Audit clavier et focus | P1 | `0.2.0` |
| Dialogues accessibles (remplacer `confirm`/`alert`) | P1 | `0.2.0` |
| Contrastes et structure des titres | P1 | `0.2.0` |
| Audit WCAG 2.1 AA | P1 | `1.0.0` |

### SEO et contenu

| Élément | Priorité | Version cible |
| --- | --- | --- |
| Métadonnées par page | P1 | `0.2.0` |
| `sitemap.xml` / `robots.txt` | P1 | `0.2.0` |
| Open Graph dynamique par table | P1 | `0.5.0` |
| Contenu d'aide enrichi (`/docs`) | P2 | `0.5.0` |

---

## 13. Risques et dépendances

| Risque | Impact | Mitigation |
| --- | --- | --- |
| Dépendance à NextAuth v5 beta | Rupture lors d'une montée | Verrouiller la version, tests, veille |
| Délivrabilité e-mail | Connexion impossible, notifications perdues | Domaine vérifié, SPF/DKIM/DMARC, fallback |
| Coût MongoDB / hébergement | Croissance non maîtrisée | Index, pagination, budgets, alertes |
| Spam et abus | Pollution, charge | Rate limiting, modération, limites de création |
| Faible masse critique | Pas assez de tables/joueurs | Partenariats clubs/boutiques, contenu, SEO local |
| Conformité RGPD | Risque juridique | Export/suppression, conservation, documentation |
| Bus factor | Un seul mainteneur | Documentation, tests, CI, revue |

### Dépendances externes

- MongoDB (Atlas ou auto-hébergé)
- Fournisseur SMTP
- Hébergeur Next.js (Vercel ou autre)
- Plausible (analytics)
- GitHub (dépôt, issues, CI)

---

## 14. Processus de roadmap

1. **Collecter** : issues GitHub, retours utilisateurs, analytics, incidents.
2. **Qualifier** : impact utilisateur, risque, effort, alignement avec la vision.
3. **Prioriser** : P0 > P1 > P2 > P3, en tenant compte des dépendances.
4. **Découper** : une version = un objectif clair, pas une liste de courses.
5. **Livrer** : une fonctionnalité n'est « faite » que si code, tests, documentation, changelog et sécurité sont à jour.
6. **Mesurer** : vérifier les métriques après chaque version.
7. **Ajuster** : déplacer, fusionner ou supprimer les éléments qui ne servent plus la vision.

### Definition of Done d'une fonctionnalité

- [ ] Comportement implémenté et testé
- [ ] Validation serveur et autorisation vérifiées
- [ ] UI responsive et accessible
- [ ] Erreurs et états de chargement gérés
- [ ] Documentation mise à jour
- [ ] Entrée ajoutée au [`CHANGELOG.md`](../CHANGELOG.md)
- [ ] Pas de régression sur les parcours existants
- [ ] Métrique de succès définie si pertinent

---

## 15. Prochaine action recommandée

Commencer par **`0.2.0`**, dans cet ordre :

1. Sécuriser les profils (validation serveur + index uniques).
2. Mettre en place la CI et les premiers tests.
3. Corriger les états d'erreur et de chargement.
4. Mettre à jour la documentation et le `README.md` racine.
5. Ajouter les métadonnées, `sitemap` et `robots`.

Une fois ces fondations posées, `0.3.0` (notifications et cycle de vie) apportera la valeur produit la plus immédiate.
