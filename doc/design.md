# Design

> Principes visuels, design system, composants, parcours utilisateur et accessibilité de Roll6.

**Dernière mise à jour :** 7 décembre 2026  
**Version applicable :** `0.1.0`

---

## 1. Principes de design

Roll6 est un produit de **mise en relation autour d'une pratique sociale** : le jeu. L'interface doit donner envie de rejoindre une table sans ajouter de friction.

| Principe | Traduction dans l'UI |
| --- | --- |
| **Clarté avant décoration** | Une table = un titre, un jeu, une date, un lieu, des places. L'information essentielle est visible sans clic. |
| **Confiance** | Les profils, les avatars, le nom du meneur et les places restantes sont explicites. |
| **Faible friction** | Connexion sans mot de passe, inscription en un clic, désinscription possible. |
| **Français d'abord** | Tous les libellés, messages d'erreur et contenus sont en français. |
| **Mobile-first** | Les listes, filtres et formulaires sont utilisables sur petit écran. |
| **Cohérence** | Primitives shadcn/ui, échelle d'espacement Tailwind, badges de statut réutilisés. |

---

## 2. Identité de marque

### Nom et logo

- Nom affiché : **Roll6**, avec « Roll » en bleu clair et « 6 » en bleu foncé dans la navigation.
- Assets : `src/assets/logo.png`, `src/assets/logo_dark.png`.
- Favicon : `src/app/favicon.ico`.

### Couleurs

L'interface utilise les couleurs Tailwind directement pour les accents, et des variables CSS pour les tokens shadcn.

| Usage | Classe / token | Rendu |
| --- | --- | --- |
| Accent de marque | `blue-300` → `blue-600` | Dégradé du hero, logo |
| Action principale | `primary` (`hsl(0 0% 9%)` en clair) | Boutons par défaut (noir) |
| Fond | `background` (`hsl(0 0% 100%)`) | Pages et cartes |
| Texte principal | `foreground` (`hsl(0 0% 3.9%)`) | Titres et corps |
| Texte secondaire | `muted-foreground` (`hsl(0 0% 45.1%)`) | Métadonnées, aides |
| Bordures | `border` (`hsl(0 0% 89.8%)`) | Cartes, séparateurs |
| Succès / ouverte | `green-100` / `green-700` | Badge « Ouverte » |
| Complète | `amber-100` / `amber-700` | Badge « Complète » |
| Fermée | `gray-100` / `gray-600` | Badge « Fermée » |
| Brouillon | `yellow-100` / `yellow-700` | Badge « Brouillon » |
| Erreur | `red-600` / `destructive` | Messages d'erreur |
| Catégorie | `blue-50` / `blue-700` | Badge de catégorie |

> ⚠️ Le mode sombre est **préparé** dans `globals.css` (bloc `.dark`) et `next-themes` est installé, mais aucun `ThemeProvider` ni sélecteur de thème n'est branché. Les composants utilisent parfois des couleurs fixes (`bg-white`, `text-gray-*`) qui ne suivraient pas le thème sombre.

### Typographie

| Élément | Police | Taille / graisse |
| --- | --- | --- |
| Titres de page | Geist Sans (variable `--font-geist-sans`) | `text-4xl` à `text-5xl`, `font-extrabold` |
| Titres de section | Geist Sans | `text-2xl` / `text-3xl`, `font-semibold` ou `font-bold` |
| Corps | Arial (règle CSS `body`) | `text-sm` à `text-lg` |
| Code / mono | Geist Mono | `font-mono` |
| Métadonnées | Hérité | `text-xs` / `text-sm`, `text-muted-foreground` |

> ⚠️ `layout.tsx` charge Geist Sans et Geist Mono, mais `globals.css` force `body { font-family: Arial, Helvetica, sans-serif; }`. La police chargée n'est donc pas utilisée pour le corps. C'est une incohérence à corriger (voir roadmap).

### Rayons, ombres et espacements

- Rayon de base : `--radius: 0.5rem`.
- Cartes : `rounded-lg`, `rounded-xl` ou `rounded-2xl` selon l'importance.
- Ombres : `shadow-sm` au repos, `shadow-md` / `shadow-lg` au survol ou pour les blocs importants.
- Largeurs de contenu : `max-w-2xl` (confirmations), `max-w-4xl` (formulaires), `max-w-5xl` / `max-w-6xl` (listes, profils).
- Espacement vertical des pages : `my-10`, `space-y-8` / `space-y-10`.
- Gaps de grille : `gap-4`, `gap-6`, `gap-8`.

---

## 3. Structure globale

```text
┌─────────────────────────────────────────────┐
│ Navbar (logo, liens, connexion/avatar)      │
├─────────────────────────────────────────────┤
│                                             │
│  Contenu de la page                         │
│  (max-w-* + px-3, my-10)                    │
│                                             │
├─────────────────────────────────────────────┤
│ Footer (à propos, CGU, confidentialité)     │
└─────────────────────────────────────────────┘
```

- `layout.tsx` enveloppe toute l'application avec `AuthProvider` (SessionProvider), `Navbar`, `Suspense` et `Footer`.
- Le `Toaster` Sonner est monté globalement, en haut à droite, avec fermeture et durée de 5 s.
- Le script Plausible est chargé en `defer` pour le domaine `roll6.net`.

### Navigation

| État | Liens |
| --- | --- |
| Déconnecté | Logo, « À propos », bouton « Connexion » |
| Connecté | Logo, « Tables », « Joueurs », menu avatar (Tableau de bord, Profil, Déconnexion) |
| Mobile | Menu hamburger pour les liens authentifiés, menu avatar inchangé |

---

## 4. Inventaire des pages

| Route | Type | Auth | Objectif |
| --- | --- | --- | --- |
| `/` | Client | Public | Landing : hero, problème, fonctionnalités, témoignages |
| `/tables` | Client | Public | Liste filtrable et paginée des tables ouvertes |
| `/tables/new` | Client | ✅ | Formulaire de création |
| `/tables/[slug]` | Serveur + client | Public | Détail d'une table, inscription |
| `/u` | Client | Public | Annuaire des profils |
| `/u/[username]` | Serveur + client | Public | Profil public |
| `/dashboard` | Client | ✅ | Mes tables, mes inscriptions, CTA création |
| `/dashboard/profile` | Client | ✅ | Édition du profil |
| `/dashboard/tables/[slug]` | Serveur + client | ✅ | Détail d'une table possédée |
| `/dashboard/tables/edit/[slug]` | Client | ✅ | Édition d'une table |
| `/auth/sign-in` | Client | Public | Connexion par e-mail |
| `/auth/verify-request` | Serveur | Public | Confirmation d'envoi du lien |
| `/table-submitted` | Serveur | Public | Confirmation de création |
| `/table-edited` | Serveur | Public | Confirmation de modification |
| `/table-deleted` | Serveur | Public | Confirmation de suppression |
| `/about` | Client | Public | Présentation du projet |
| `/docs` | Client | Public | Aide utilisateur statique |
| `/tos` | Serveur | Public | Conditions d'utilisation |
| `/privacy-policy` | Serveur | Public | Politique de confidentialité |

---

## 5. Composants

### Primitives UI (`src/components/ui`)

Issues de shadcn/ui, style `new-york`, base `neutral`, icônes Lucide.

| Composant | Usage |
| --- | --- |
| `button.tsx` | Boutons et variantes (`default`, `outline`, `ghost`, `destructive`) |
| `input.tsx`, `textarea.tsx` | Champs de formulaire |
| `label.tsx` | Libellés accessibles |
| `select.tsx` | Menus déroulants (catégorie, jeu, durée, niveau, statut) |
| `radio-group.tsx` | Sélection d'avatar |
| `dropdown-menu.tsx` | Menu du compte |
| `avatar.tsx` | Avatar de la navbar |
| `form.tsx` | Intégration React Hook Form + messages d'erreur |
| `sonner.tsx` | Toaster global |

### Composants métier

| Composant | Rôle |
| --- | --- |
| `Navbar` | Navigation responsive, session, avatar, déconnexion |
| `Footer` | Liens légaux et mention de copyright |
| `Hero` | Accroche et deux CTA (« Trouver une table », « Trouver des joueurs ») |
| `Problem` | Bloc « Pourquoi Roll6 ? » |
| `Features` | Trois bénéfices : proposer, réserver, communauté |
| `Testimonials` | Trois témoignages statiques |
| `TableFilterSidebar` | Filtres titre, catégorie, jeu, lieu + reset |
| `TableResults` | Liste + pagination |
| `TableListItem` | Carte de table dans la liste |
| `TablePage` | Détail complet, inscription/désinscription, participants |
| `TableForm` | Création/édition avec `RHF` + `Zod` |
| `MyTables` | Liste des tables possédées, actions voir/modifier/supprimer |
| `RegisteredTables` | Liste des inscriptions |
| `ProfilePage` | Profil public (avatar, jeux, expérience, bio Markdown) |
| `GamesInput` | Autocomplétion de jeux avec tags (3 max) |
| `CityInput` | Autocomplétion de villes (chargement paresseux) |
| `LoadingButton` | Bouton avec état de chargement |
| `AuthProvider` | SessionProvider NextAuth |
| `user-auth-form-sign-in` | Formulaire de connexion e-mail |

---

## 6. Parcours utilisateur

### 6.1 Découvrir une table (public)

1. Arrivée sur `/` → hero + CTA « Trouver une table ».
2. `/tables` → filtres à gauche (desktop) ou en haut (mobile), résultats à droite.
3. Carte de table : catégorie, jeu, titre, date, durée, lieu, places, prix, niveau, ancienneté.
4. Clic → `/tables/[slug]` : détail, description Markdown, meneur, participants, places restantes.
5. Si non connecté → CTA « Se connecter pour s'inscrire » avec `callbackUrl`.

### 6.2 S'inscrire

1. Connexion par lien magique.
2. Retour sur la table via `callbackUrl`.
3. Bouton « S'inscrire » si la table est ouverte, non complète et que l'utilisateur n'est pas le meneur.
4. Toast de succès, rechargement des données, compteur de places mis à jour.
5. Si déjà inscrit → « Se désinscrire ».

### 6.3 Créer une table

1. `/dashboard` ou `/tables` → « Proposer une table ».
2. `/tables/new` : titre, catégorie, jeu dépendant de la catégorie, date/heure, durée, lieu avec autocomplétion, option en ligne, places, niveau, prix, description, lien de contact, statut.
3. Soumission → Server Action → redirection `/table-submitted`.
4. La table apparaît dans `/tables` si elle est ouverte et à venir.

### 6.4 Gérer ses tables

1. `/dashboard` → section « Mes tables ».
2. Chaque ligne : titre, jeu, date, places, statut, actions Voir/Modifier/Supprimer.
3. Suppression via `confirm()` natif puis `DELETE`.
4. Édition → formulaire prérempli → `/table-edited`.

### 6.5 Profil et communauté

1. `/u` → grille de cartes (avatar, nom, expérience, jeux préférés).
2. `/u/[username]` → profil détaillé avec bio Markdown et site web.
3. `/dashboard/profile` → édition : pseudo, nom, jeux préférés (3 max), expérience, site, bio, avatar.
4. Vérification du pseudo avant sauvegarde (réservé + disponibilité).
5. Toast de succès/erreur.

---

## 7. États et feedback

| État | Traitement actuel |
| --- | --- |
| Chargement | Texte « Chargement... » ou spinner Lucide + texte |
| Liste vide | Message contextualisé + CTA (ex. « Proposer ma première table ») |
| Erreur de chargement | Texte rouge avec le message |
| Succès d'action | Toast Sonner vert |
| Erreur d'action | Toast Sonner rouge + message inline pour l'inscription |
| Suppression | `confirm()` navigateur, puis `alert()` en cas d'erreur |
| Formulaire invalide | Messages Zod sous les champs via `FormMessage` |
| Bouton en cours | `LoadingButton` ou spinner dans le bouton |

### Ton des messages

- Français, direct, sans jargon technique.
- Exemples : « Votre inscription est confirmée ! », « Cette table est complète. », « Les inscriptions sont fermées. »
- Les erreurs techniques ne sont pas exposées à l'utilisateur, sauf dans les tableaux de bord où le message de l'API est affiché tel quel.

---

## 8. Responsive

| Breakpoint | Comportement |
| --- | --- |
| `< sm` (640) | Sidebar de filtres en pleine largeur au-dessus des résultats, hero compact, formulaires en une colonne, menu hamburger |
| `sm` | En-têtes de listes en ligne, grilles de métadonnées sur 2 colonnes |
| `md` (768) | Sidebar sticky `w-[280px]`, formulaires sur 2 colonnes, navbar complète |
| `lg` (1024) | Détail de table en `[1fr_280px]`, grilles de fonctionnalités sur 3 colonnes |
| `xl` | Avatars du profil centrés ou en ligne selon la largeur |

Points d'attention :

- La sidebar de filtres est `md:sticky md:top-4`, mais la navbar n'est pas sticky : le décalage peut être perfectible.
- Les tableaux de bord utilisent `container mx-auto` alors que le reste utilise `max-w-*` : léger manque d'homogénéité.
- Les cartes de table sont des `article` cliquables enveloppés dans un `Link` : le survol est correct, mais le focus clavier mérite d'être vérifié.

---

## 9. Accessibilité

### Ce qui est déjà en place

- Structure sémantique globale : `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`.
- `aria-label` sur le bouton hamburger et le bouton de retrait de ville.
- `FormLabel` associé aux champs via shadcn.
- Messages d'erreur affichés sous les champs.
- Boutons avec texte explicite (pas uniquement des icônes).
- `alt` sur les images d'avatar (parfois vide pour les décorations, ce qui est acceptable).
- Contraste globalement correct sur les textes principaux.

### Améliorations recommandées

1. Vérifier le contraste de `muted-foreground` sur fond blanc et des badges colorés.
2. Ajouter un lien d'évitement (« Aller au contenu »).
3. Rendre les cartes de table focusables avec un style de focus visible.
4. Remplacer `confirm()`/`alert()` par des dialogues accessibles.
5. Annoncer les changements de statut (inscription, suppression) via une région live ou le toast (Sonner le fait déjà en partie).
6. Utiliser un seul `h1` par page ; les cartes de profils utilisent actuellement `h1`/`h2` de manière répétée.
7. Documenter les raccourcis clavier si des menus personnalisés sont ajoutés.
8. Tester avec un lecteur d'écran sur les parcours connexion, inscription et création de table.

---

## 10. Contenu et rédaction

- **Langue :** français, avec accents et typographie française (espaces insécables à surveiller).
- **Vocabulaire :**
  - « table » = une partie proposée ;
  - « meneur de jeu » / « MJ » = organisateur ;
  - « joueur » = participant ;
  - « inscription » = réservation d'une place ;
  - « brouillon », « ouverte », « fermée », « complète » = statuts.
- **Dates :** format `EEEE d MMMM 'à' HH:mm` via date-fns (`fr`), et format court `EEE d MMM 'à' HH:mm`.
- **Prix :** `formatMoney` en EUR par défaut, avec support USD/DZD dans le helper.
- **Markdown :** descriptions de tables et bios de profils rendues par `react-markdown` (HTML brut non activé par défaut).

---

## 11. Assets

| Asset | Emplacement | Usage |
| --- | --- | --- |
| `logo.png`, `logo_dark.png` | `src/assets` | Logo |
| `avatar-1.png`, `avatar-2.png`, `avatar-3.png` | `src/assets` | Avatars sélectionnables |
| `kenny-eliason-...jpg` | `src/assets` | Visuel éventuel |
| `tipeee_tip_btn.svg` | `src/assets` | Bouton de pourboire (non utilisé dans les pages actuelles) |
| Images Open Graph / hero | `public/` | Métadonnées et landing |

---

## 12. Backlog design

| Priorité | Élément |
| --- | --- |
| P0 | Corriger la typographie (utiliser Geist partout) |
| P0 | Uniformiser les largeurs de contenu et les espacements |
| P1 | Brancher le mode sombre (`next-themes` + `ThemeProvider` + sélecteur) |
| P1 | Remplacer `confirm()`/`alert()` par des dialogues accessibles |
| P1 | Ajouter des squelettes de chargement plutôt que du texte brut |
| P1 | Améliorer le focus et la navigation clavier |
| P2 | Créer une page 404 et des états d'erreur illustrés |
| P2 | Ajouter des transitions discrètes sur les listes et les cartes |
| P2 | Enrichir la page d'accueil avec de vraies données (tables à venir, profils) |
| P3 | Concevoir une identité visuelle plus affirmée (illustrations, motifs) |

Voir la [feuille de route](./roadmap.md) pour l'ordonnancement.
