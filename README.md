# UM6P Vote

Application web permettant aux étudiants de se connecter et de voter **Yes** ou **No** pour des événements proposés. Les compteurs sont mis à jour en temps réel.

> Projet réalisé dans le cadre de la formation — Université Cadi Ayyad, École Nationale des Sciences Appliquées de Safi, Département IRT.

**Application en ligne :** https://um6p-vote-4568a.web.app

---

## Captures d'écran

| Connexion | Inscription |
|---|---|
| ![Connexion](docs/screenshots/01-connexion.png) | ![Inscription](docs/screenshots/02-inscription.png) |


## Fonctionnalités

- **Authentification** : inscription et connexion par e-mail et mot de passe (Firebase Authentication), limitées au domaine universitaire.
- **Vérification de l'e-mail** : un lien est envoyé à l'inscription, et le vote n'est possible qu'une fois l'adresse vérifiée.
- **Liste des événements** : titre, image, description, date, prix (ou « Gratuit »), nombre de votes Yes et No, barre de proportion.
- **Vote Yes / No** : un seul vote par étudiant et par événement, avec compteurs mis à jour en temps réel.
- **Interface responsive** : utilisable sur ordinateur, tablette et smartphone.

## Technologies utilisées

| Outil | Rôle |
|---|---|
| Vue.js 3 (Composition API, `<script setup>`) | Interface utilisateur |
| Vite | Outil de développement et de build |
| Firebase Authentication | Inscription et connexion |
| Cloud Firestore | Base de données en temps réel |
| Règles de sécurité Firestore | Protection des données côté serveur |
| Firebase Hosting | Déploiement de l'application |
| Node.js / npm | Gestion des dépendances |
| Git / GitHub | Versionnement du code |

## Structure du projet

```
um6p-vote/
├── public/images/            Images des événements
├── src/
│   ├── components/
│   │   ├── AuthForm.vue      Formulaire connexion / inscription
│   │   └── EventCard.vue     Carte d'un événement + boutons de vote
│   ├── composables/
│   │   ├── useAuth.js        Logique d'authentification
│   │   └── useEvents.js      Événements, votes et transaction de vote
│   ├── App.vue               Page principale
│   ├── firebase.js           Initialisation de Firebase
│   ├── main.js
│   └── style.css
├── firestore.rules           Règles de sécurité
├── firebase.json             Configuration de l'hébergement
└── .env.example              Modèle de configuration
```

## Modèle de données (Firestore)

**Collection `events`**

| Champ | Type | Exemple |
|---|---|---|
| title | string | Concert de fin d'année |
| description | string | Un concert pour célébrer la fin de l'année. |
| date | timestamp | 5 décembre 2026, 12:00 |
| img | string | /images/um6p_image.jpg |
| isFree | boolean | true |
| Price | number | 0 |
| yesVotes | number | 0 |
| noVotes | number | 0 |
| createdAt / updatedAt | timestamp | |

**Collection `votes`** — l'identifiant du document est `uid_eventId`

| Champ | Type |
|---|---|
| eventId | string |
| userId | string |
| vote | `"yes"` ou `"no"` |
| createdAt | timestamp |

## Comment fonctionne le vote

1. L'application écoute les collections `events` et `votes` avec `onSnapshot` : l'affichage se met à jour en temps réel.
2. Au clic sur Yes ou No, une **transaction Firestore** crée le document de vote et incrémente le compteur de l'événement en une seule opération atomique.
3. Comme l'identifiant du vote est `uid_eventId`, un étudiant **ne peut pas voter deux fois** pour le même événement.
4. Les **règles de sécurité** appliquent ces contraintes côté serveur, même si quelqu'un contourne l'interface :
   - seuls les comptes avec un e-mail vérifié du domaine autorisé peuvent lire et voter ;
   - un événement ne peut être modifié que par `+1` sur un seul compteur, en même temps que la création du vote ;
   - un vote ne peut être ni modifié ni supprimé.

## Installation

Prérequis : [Node.js](https://nodejs.org) (version LTS).

```bash
git clone https://github.com/VOTRE-UTILISATEUR/um6p-vote.git
cd um6p-vote
npm install
```

1. Créez un projet sur la [console Firebase](https://console.firebase.google.com).
2. Activez **Authentication > E-mail/Mot de passe**.
3. Créez une base **Firestore** (mode production) et publiez le contenu de `firestore.rules` dans l'onglet Règles.
4. Ajoutez une **application Web** et copiez sa configuration.
5. Copiez `.env.example` en `.env` et remplissez-le :

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_ALLOWED_DOMAIN=um6p.ma
```

6. Ajoutez des événements dans la collection `events` depuis la console Firestore.
7. Lancez l'application :

```bash
npm run dev
```

Elle est disponible sur http://localhost:5173.

## Déploiement

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy --only hosting --project VOTRE-ID-PROJET
```

Le domaine autorisé est fixé au moment du `npm run build` : reconstruisez et redéployez après toute modification du `.env`.

## Problèmes rencontrés et solutions

- **`npm install` : erreur `ECONNRESET`** — coupure réseau pendant le téléchargement. Résolu en relançant l'installation avec plus de tentatives.
- **`Missing or insufficient permissions`** — les règles exigent un e-mail vérifié. Résolu en vérifiant l'adresse, puis en se reconnectant pour renouveler le jeton.

- **Image de l'événement cassée** — le champ `img` contenait l'adresse d'une page web et non d'une image. Corrigé avec un lien direct ou une image placée dans `public/images`.
