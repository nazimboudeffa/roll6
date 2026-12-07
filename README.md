# Roll6 - Plateforme de tables de jeu

Plateforme de mise en relation entre meneurs de jeu et joueurs, développée avec **Next.js 16** et **MongoDB**.

Chaque utilisateur peut proposer une table de **jeu de rôle** ou de **jeu de société** : il choisit un jeu dans le catalogue, indique une date, un lieu, une durée et un nombre de places. Les autres joueurs consultent les tables, réservent leur place et peuvent se désinscrire à tout moment.

## 🌟 Fonctionnalités

- Publier une table avec un jeu issu d'un catalogue mixte JDR / jeux de société
- Rechercher et filtrer les tables par titre, catégorie, jeu et lieu
- Inscription des joueurs avec gestion automatique des places restantes
- Désinscription et liste des participants
- Profils de joueurs et de meneurs de jeu (bio, jeux préférés, expérience)
- Connexion par lien magique envoyé par e-mail
- Interface entièrement en français

## 📚 Documentation

La documentation technique et produit est disponible dans le dossier [`doc/`](./doc/README.md) :

- [Architecture](./doc/architecture.md) — stack, organisation du code, flux et décisions techniques
- [Modèle de données](./doc/data-model.md) — collections MongoDB, schémas et index
- [API](./doc/api.md) — routes HTTP et Server Actions
- [Design](./doc/design.md) — design system, composants et parcours utilisateur
- [Sécurité & vie privée](./doc/security.md) — authentification, risques et RGPD
- [Développement](./doc/development.md) — installation, conventions, recettes et déploiement
- [Feuille de route](./doc/roadmap.md) — versions à venir et priorités
- [Changelog](./CHANGELOG.md) — historique des versions et des changements

## 🛠️ Installation

### Prérequis

- Node.js >= 20.9 (imposé par Next.js 16)
- Next.js >= 16
- MongoDB en local ou via un service cloud comme Atlas

### Étapes

1. Clonez le dépôt :

   ```bash
   git clone https://github.com/nazimboudeffa/roll6.git
   cd roll6
   ```

2. Installez les dépendances :

   ```bash
   npm install
   ```

3. Configurez les variables d'environnement :

   Créez un fichier `.env.local` à la racine avec les clés suivantes :

   ```env
   MONGODB_URI=mongodb://localhost:27017/tableetdes
   NEXTAUTH_URL=http://localhost:3000
   AUTH_SECRET=super_secret
   EMAIL_SERVER=smtp://<username>:<password>@<smtp-host>:<port>
   EMAIL_FROM=youremail@example.com
   ```

4. Lancez le serveur de développement :

   ```bash
   npm run dev
   ```

5. Ouvrez http://localhost:3000 dans votre navigateur.

## 🤝 Contribuer

Les contributions sont les bienvenues ! Voici comment :

- Forkez le projet.
- Créez une branche pour votre fonctionnalité : `git checkout -b feature/ma-fonctionnalite`.
- Soumettez une Pull Request.

## 📜 Licence

GNU/AFFERO
