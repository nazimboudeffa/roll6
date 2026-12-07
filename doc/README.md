# Documentation Roll6

> Documentation technique et produit de **Roll6**, la plateforme qui met en relation les meneurs de jeu et les joueurs autour de tables de jeu de rôle et de jeux de société.

**Version documentée :** `0.1.0`  
**Dernière mise à jour :** 7 décembre 2026

---

## Par où commencer ?

| Document | Pour qui ? | Ce que vous y trouverez |
| --- | --- | --- |
| [Architecture](./architecture.md) | Développeurs, contributeurs | Stack, organisation du code, flux applicatifs, décisions techniques, dette |
| [Modèle de données](./data-model.md) | Développeurs, admin BDD | Collections MongoDB, schémas Mongoose, relations, index, cycle de vie |
| [API](./api.md) | Développeurs, intégrateurs | Routes HTTP, actions serveur, formats de requête/réponse, codes d'erreur |
| [Design](./design.md) | Designers, développeurs front | Design system, composants, parcours utilisateur, responsive, accessibilité |
| [Sécurité & vie privée](./security.md) | Développeurs, mainteneurs | Authentification, autorisations, risques connus, RGPD |
| [Développement](./development.md) | Contributeurs | Installation, scripts, conventions, recettes, déploiement, dépannage |
| [Feuille de route](./roadmap.md) | Toute l'équipe, product | Versions à venir, priorités, critères de sortie, dette technique |
| [Changelog](../CHANGELOG.md) | Toute l'équipe, utilisateurs | Historique des versions publiées et des changements |

---

## Roll6 en bref

Roll6 permet à un **meneur de jeu** de publier une table en choisissant :

- un jeu dans un catalogue mixte **JDR / jeu de société** ;
- une date, une durée et un lieu (ou une partie en ligne) ;
- un nombre de places, un niveau et un prix éventuel.

Les **joueurs** parcourent les tables, filtrent par jeu, catégorie ou ville, consultent les places restantes et s'inscrivent en un clic. Chaque utilisateur dispose d'un profil public avec ses jeux préférés, son expérience et une bio.

### Fiche d'identité

| Élément | Valeur |
| --- | --- |
| Nom | Roll6 |
| Site | <https://roll6.net> |
| Dépôt | <https://github.com/nazimboudeffa/roll6> |
| Version actuelle | `0.1.0` |
| Langue de l'interface | Français |
| Licence | GNU Affero General Public License (AGPL) |
| Stack principale | Next.js 16, React 19, TypeScript, MongoDB, NextAuth v5 |
| Hébergement cible | Vercel (ou tout hôte Node.js compatible Next.js) |

---

## Principes de cette documentation

1. **La documentation vit avec le code.** Toute fonctionnalité qui modifie l'architecture, le modèle de données, l'API, le design ou la roadmap doit mettre à jour le document concerné dans la même contribution.
2. **Une source de vérité par sujet.** L'architecture décrit les choix ; l'API décrit les contrats ; le modèle de données décrit la persistance ; la roadmap décrit le futur.
3. **Les écarts sont documentés.** Quand le code et l'intention divergent, l'écart est signalé explicitement plutôt que masqué.
4. **Pas de promesse de date.** Les versions de la roadmap sont ordonnées par priorité ; les horizons sont indicatifs.

### Légende utilisée dans la documentation

| Symbole | Signification |
| --- | --- |
| ✅ | Fait, livré ou conforme |
| 🚧 | En cours ou partiel |
| 📋 | Planifié, priorisé |
| 💡 | Idée à arbitrer |
| ⚠️ | Risque, dette ou point d'attention |
| 🔒 | Sujet sécurité / conformité |

---

## Structure du dépôt (vue rapide)

```text
roll6/
├── doc/                  # Cette documentation
├── public/               # Images et fichiers statiques
├── src/
│   ├── app/              # Routes, pages, layouts et API (App Router)
│   ├── assets/           # Images importées par le bundler
│   ├── components/       # Composants métier et primitives UI
│   └── lib/              # Logique partagée : auth, BDD, modèles, validation
├── proxy.ts              # Proxy d'authentification Next.js 16
├── next.config.ts        # Redirections héritées de l'ancien nommage
├── tailwind.config.ts    # Design tokens Tailwind
└── package.json
```

Pour le détail, voir [Architecture](./architecture.md).

---

## Contribuer à la documentation

- Utiliser le **français** pour les documents produit et les commentaires destinés à l'équipe.
- Garder le **code, les noms de variables et les routes en anglais** comme dans le reste du projet.
- Préférer les **tableaux** et les **listes courtes** aux longs paragraphes.
- Mettre à jour la date en haut du document concerné.
- Pour ajouter un document, l'ajouter au tableau ci-dessus et, si pertinent, à la section « Documentation » du `README.md` racine.
