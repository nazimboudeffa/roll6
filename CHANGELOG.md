# Changelog

Tous les changements notables de Roll6 sont documentés dans ce fichier.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

- **Ajouté** : nouvelles fonctionnalités.
- **Modifié** : changements de comportement ou de contenu existant.
- **Déprécié** : fonctionnalités encore disponibles mais vouées à disparaître.
- **Retiré** : fonctionnalités supprimées.
- **Corrigé** : corrections de bugs.
- **Sécurité** : corrections et renforcements liés à la sécurité.

La feuille de route détaillée des prochaines versions est disponible dans [`doc/roadmap.md`](./doc/roadmap.md).

---

## [Non publié]

### Ajouté

- Documentation technique et produit dans `doc/` : architecture, modèle de données, API, design, sécurité, développement et feuille de route.
- Ce fichier `CHANGELOG.md`.

### Modifié

- `README.md` : mention de Next.js 16 et Node.js ≥ 20.9, ajout des liens vers la documentation.

### À venir

- Voir la [feuille de route](./doc/roadmap.md) pour les versions `0.2.0` à `1.0.0`.

---

## [0.1.0] - 2026-12-06

Version initiale de Roll6, initialement développée sous le nom « Table & Dés ».

### Ajouté

- Authentification sans mot de passe par lien magique e-mail avec NextAuth v5, adaptateur MongoDB et Nodemailer.
- Catalogue mixte de jeux de rôle et de jeux de société, avec catégorie associée.
- Création, modification et suppression de tables de jeu.
- Formulaire de table complet : titre, catégorie, jeu, description Markdown, date et heure, durée, lieu avec autocomplétion, option « partie en ligne », nombre de places, niveau, prix, lien de contact et statut.
- Liste publique des tables à venir avec filtres par titre, catégorie, jeu et lieu, pagination et exclusion des tables passées.
- Inscription et désinscription atomiques avec gestion des places restantes.
- Refus d'inscription si la table est complète, fermée, si l'utilisateur est déjà inscrit ou s'il est le meneur.
- Profils publics : pseudo, nom affiché, bio Markdown, jeux préférés (3 maximum), expérience, site web et avatar.
- Annuaire de la communauté sur `/u` et page de profil publique sur `/u/[username]`.
- Tableau de bord utilisateur : mes tables, mes inscriptions, édition et suppression.
- Validation des pseudos réservés et vérification de disponibilité lors de l'édition du profil.
- Autocomplétion des villes dans le formulaire de table.
- Interface responsive en français basée sur Tailwind CSS, shadcn/ui et Lucide.
- Notifications de succès et d'erreur avec Sonner.
- Pages de confirmation après création, modification et suppression d'une table.
- Pages « À propos », « Documentation », conditions d'utilisation et politique de confidentialité.
- Métadonnées SEO et Open Graph pour le site.
- Mesure d'audience avec Plausible.
- Redirections de compatibilité de l'ancien nommage `/jobs` vers `/tables`.

### Modifié

- Renommage du produit « Table & Dés » en **Roll6**, avec le domaine `roll6.net` et le dépôt GitHub `nazimboudeffa/roll6`.
- Mise à jour vers Next.js 16.5.0 et React 19.
- Migration de `middleware.ts` vers `proxy.ts` pour le runtime Node de Next.js 16.
- Ajustements du footer, des boutons, du menu utilisateur et de plusieurs textes.
- Amélioration de l'affichage des jeux sélectionnés dans le profil.
- Amélioration de la liste des profils et de l'affichage des jeux.

### Corrigé

- Erreur 500 liée au middleware après la migration vers Next.js 16.
- Affichage des jeux sélectionnés dans le formulaire de profil.
- Affichage des tables auxquelles l'utilisateur est inscrit dans le tableau de bord.
- Divers ajustements d'affichage sur la liste des profils.

### Sécurité

- Contrôle des pseudos réservés à la création et à la modification du profil.
- Échappement des expressions régulières utilisées dans les filtres de recherche des tables.
- Sessions et liens de connexion gérés par NextAuth.

> Les limites de sécurité connues de cette version sont documentées dans [`doc/security.md`](./doc/security.md). Elles devront être traitées avant une ouverture à grande échelle, en priorité dans la version `0.2.0`.

---

## Correspondance avec la feuille de route

| Version | Statut | Contenu principal |
| --- | --- | --- |
| `0.1.0` | ✅ Actuelle | Publication, découverte et inscription aux tables |
| `0.2.0` | 📋 Planifiée | Qualité, tests, CI, validation serveur, index, sécurité |
| `0.3.0` | 📋 Planifiée | Notifications, rappels, annulation, liste d'attente |
| `0.4.0` | 📋 Planifiée | Outils meneur, tables privées, campagnes, statistiques |
| `0.5.0` | 📋 Planifiée | Recherche par distance, carte, découverte, partage |
| `0.6.0` | 📋 Planifiée | Modération, rôles, administration, anti-abus |
| `1.0.0` | 📋 Planifiée | Stabilité, RGPD, observabilité, audit sécurité |

Voir le détail dans [`doc/roadmap.md`](./doc/roadmap.md).

---

## Liens

- [Dépôt GitHub](https://github.com/nazimboudeffa/roll6)
- [Documentation](./doc/README.md)
- [Feuille de route](./doc/roadmap.md)
- [Signaler un bug](https://github.com/nazimboudeffa/roll6/issues)

<!--
Lors de la publication d'une version :
1. remplacer « Non publié » par le numéro et la date ;
2. créer une nouvelle section « Non publié » vide ;
3. mettre à jour `version` dans `package.json` ;
4. créer un tag Git `vX.Y.Z` et une release GitHub.
-->
