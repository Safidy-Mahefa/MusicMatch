# 📁 Structure du Projet Music Match - Guide Complet

## 🏗️ Vue d'ensemble de l'architecture

```
music-match-pro/
├── client/                 # Application frontend (navigateur)
├── server/                 # Serveur de signaling WebRTC + API
├── shared/                 # Code partagé entre client et serveur
├── docs/                   # Documentation technique
├── assets/                 # Assets globaux (logos, mockups, etc.)
├── .gitignore             # Fichiers à ignorer par Git
├── README.md              # Documentation principale
└── docker-compose.yml     # Configuration Docker (optionnel)
```

---

## 📱 CLIENT (Frontend)

### Structure complète
```
client/
├── public/                 # Fichiers statiques publics
│   ├── index.html         # Point d'entrée HTML
│   ├── favicon.ico        # Icône du site
│   ├── manifest.json      # Configuration PWA (Progressive Web App)
│   ├── robots.txt         # Instructions pour les crawlers
│   ├── assets/            # Assets publics
│   │   ├── images/        # Images (logos, backgrounds)
│   │   └── icons/         # Icônes SVG, PNG
│   └── fonts/             # Polices custom
│
├── src/                   # Code source principal
│   ├── components/        # Composants UI réutilisables
│   │   ├── screens/       # Écrans complets (pages)
│   │   │   ├── HomeScreen.js
│   │   │   ├── CreateRoomScreen.js
│   │   │   ├── JoinRoomScreen.js
│   │   │   ├── SelectionScreen.js
│   │   │   ├── PlayerScreen.js
│   │   │   └── HistoryScreen.js
│   │   │
│   │   ├── ui/            # Composants UI génériques
│   │   │   ├── Button.js
│   │   │   ├── Input.js
│   │   │   ├── Modal.js
│   │   │   └── Loader.js
│   │   │
│   │   ├── player/        # Composants liés au player
│   │   │   ├── UserProfile.js
│   │   │   ├── NowPlaying.js
│   │   │   ├── ReactionBubble.js
│   │   │   ├── ReactionsPanel.js
│   │   │   └── ProgressBar.js
│   │   │
│   │   └── room/          # Composants liés aux rooms
│   │       ├── RoomCode.js
│   │       ├── ConnectionStatus.js
│   │       └── SongList.js
│   │
│   ├── services/          # Logique métier et services
│   │   ├── webrtc/        # Gestion WebRTC
│   │   │   ├── PeerConnection.js      # Connexion P2P
│   │   │   ├── DataChannel.js         # Canal de données
│   │   │   ├── AudioStream.js         # Streaming audio
│   │   │   └── SignalingClient.js     # Client WebSocket
│   │   │
│   │   ├── audio/         # Gestion audio
│   │   │   ├── AudioPlayer.js         # Lecture de fichiers
│   │   │   ├── AudioAnalyzer.js       # Analyse (waveform, etc.)
│   │   │   └── FileReader.js          # Lecture fichiers locaux
│   │   │
│   │   └── room/          # Gestion des rooms
│   │       ├── RoomManager.js         # Création/jointure
│   │       ├── QueueManager.js        # Gestion de la queue
│   │       └── SessionManager.js      # Gestion de session
│   │
│   ├── utils/             # Fonctions utilitaires
│   │   ├── helpers.js     # Fonctions helper génériques
│   │   ├── validators.js  # Validation de données
│   │   ├── formatters.js  # Formatage (temps, texte, etc.)
│   │   └── logger.js      # Logging côté client
│   │
│   ├── styles/            # Styles CSS
│   │   ├── main.css       # Styles globaux
│   │   ├── variables.css  # Variables CSS (couleurs, etc.)
│   │   ├── reset.css      # CSS reset
│   │   ├── components/    # Styles par composant
│   │   │   ├── buttons.css
│   │   │   ├── inputs.css
│   │   │   └── modals.css
│   │   └── screens/       # Styles par écran
│   │       ├── home.css
│   │       ├── player.css
│   │       └── history.css
│   │
│   ├── config/            # Configuration
│   │   ├── constants.js   # Constantes (URLs, limites, etc.)
│   │   └── settings.js    # Paramètres de l'app
│   │
│   ├── app.js             # Point d'entrée JavaScript
│   └── router.js          # Gestion de la navigation
│
├── package.json           # Dépendances npm
├── .env.example           # Variables d'environnement (exemple)
└── README.md              # Documentation client
```

### 📝 Détail des dossiers CLIENT

#### `public/` - Fichiers statiques
- **Contenu** : Fichiers servis directement par le serveur web
- **Utilisation** : HTML, images, icônes, polices, manifest PWA
- **Règle** : Tout ce qui ne nécessite pas de compilation

#### `src/components/` - Composants UI
- **screens/** : Écrans complets (1 fichier = 1 page)
- **ui/** : Composants réutilisables (boutons, inputs, modals)
- **player/** : Composants spécifiques au lecteur audio
- **room/** : Composants de gestion de room
- **Règle** : 1 composant = 1 responsabilité

#### `src/services/` - Logique métier
- **webrtc/** : Tout ce qui touche à WebRTC (P2P, signaling)
- **audio/** : Gestion de l'audio (lecture, analyse)
- **room/** : Gestion des rooms et sessions
- **Règle** : Pas de DOM ici, que de la logique pure

#### `src/utils/` - Utilitaires
- Fonctions helper réutilisables
- Pas de dépendance avec le reste de l'app
- Fonctions pures autant que possible

#### `src/styles/` - Styles
- Organisation modulaire par composant
- Variables CSS pour la cohérence
- Responsive design

#### `src/config/` - Configuration
- Constantes globales
- URLs des APIs
- Paramètres de l'application

---

## 🖥️ SERVER (Backend)

### Structure complète
```
server/
├── src/
│   ├── routes/            # Définition des routes
│   │   ├── index.js       # Routes principales
│   │   ├── room.routes.js # Routes pour les rooms
│   │   └── health.routes.js # Health check
│   │
│   ├── controllers/       # Contrôleurs (logique des routes)
│   │   ├── room.controller.js
│   │   └── signaling.controller.js
│   │
│   ├── services/          # Services métier
│   │   ├── signaling/     # Service de signaling WebRTC
│   │   │   ├── SignalingServer.js
│   │   │   └── RoomRegistry.js
│   │   │
│   │   └── room/          # Gestion des rooms
│   │       └── RoomService.js
│   │
│   ├── middleware/        # Middlewares Express
│   │   ├── auth.js        # Authentification (futur)
│   │   ├── cors.js        # Configuration CORS
│   │   ├── errorHandler.js # Gestion des erreurs
│   │   └── logger.js      # Logging des requêtes
│   │
│   ├── config/            # Configuration serveur
│   │   ├── constants.js   # Constantes
│   │   ├── database.js    # Config DB (futur)
│   │   └── websocket.js   # Config WebSocket
│   │
│   ├── utils/             # Utilitaires serveur
│   │   ├── logger.js      # Logger Winston/Pino
│   │   └── helpers.js     # Fonctions helper
│   │
│   ├── app.js             # Configuration Express
│   └── server.js          # Point d'entrée serveur
│
├── tests/                 # Tests unitaires et d'intégration
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── package.json
├── .env.example
├── .eslintrc.js           # Configuration ESLint
└── README.md
```

### 📝 Détail des dossiers SERVER

#### `src/routes/` - Routes API
- Définition des endpoints
- Validation des requêtes
- Délégation aux contrôleurs

#### `src/controllers/` - Contrôleurs
- Logique de traitement des requêtes
- Appel aux services
- Formatage des réponses

#### `src/services/` - Services métier
- **signaling/** : Serveur WebSocket pour WebRTC
- **room/** : Gestion du cycle de vie des rooms
- Logique métier pure

#### `src/middleware/` - Middlewares
- Interception des requêtes
- Authentification, CORS, logs, erreurs

#### `src/config/` - Configuration
- Variables d'environnement
- Configuration des services (DB, WebSocket)

#### `tests/` - Tests
- **unit/** : Tests unitaires
- **integration/** : Tests d'intégration
- **e2e/** : Tests end-to-end

---

## 🔄 SHARED (Code partagé)

### Structure
```
shared/
├── types/                 # Types et interfaces
│   ├── Room.js           # Type Room
│   ├── User.js           # Type User
│   ├── Song.js           # Type Song
│   └── Message.js        # Type Message
│
├── constants/            # Constantes communes
│   ├── events.js         # Événements WebSocket
│   ├── errors.js         # Codes d'erreur
│   └── config.js         # Configuration partagée
│
└── utils/                # Utilitaires partagés
    ├── validation.js     # Validation de données
    └── formatters.js     # Formatage de données
```

### 📝 Pourquoi un dossier SHARED ?
- **DRY** : Évite la duplication de code
- **Cohérence** : Même logique client/serveur
- **Maintenance** : Un seul endroit à modifier
- **Exemple** : Validation d'un code room (6 caractères, alphanumériques)

---

## 📚 DOCS (Documentation)

### Structure
```
docs/
├── api/                   # Documentation API
│   ├── REST.md           # Endpoints REST
│   ├── WebSocket.md      # Protocole WebSocket
│   └── examples.md       # Exemples d'utilisation
│
├── architecture/         # Architecture technique
│   ├── overview.md       # Vue d'ensemble
│   ├── webrtc-flow.md    # Flux WebRTC
│   ├── data-models.md    # Modèles de données
│   └── diagrams/         # Diagrammes (Mermaid, Draw.io)
│
└── deployment/           # Guides de déploiement
    ├── development.md    # Env de développement
    ├── production.md     # Env de production
    └── troubleshooting.md # Résolution de problèmes
```

---

## 🎨 ASSETS (Assets globaux)

### Structure
```
assets/
├── branding/             # Branding et identité
│   ├── logo.svg
│   ├── logo-dark.svg
│   └── colors.md         # Palette de couleurs
│
├── mockups/              # Maquettes UI/UX
│   ├── figma-link.txt
│   └── screenshots/
│
└── marketing/            # Matériel marketing
    └── og-image.png      # Image Open Graph
```

---

## 📄 Fichiers racine

### `.gitignore`
```gitignore
# Dépendances
node_modules/
package-lock.json

# Environnement
.env
.env.local

# Build
dist/
build/

# Logs
*.log
logs/

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
```

### `README.md` (racine)
- Présentation du projet
- Quick start guide
- Structure du projet
- Contribution guidelines
- Licence

### `package.json` (racine - si monorepo)
```json
{
  "name": "music-match-monorepo",
  "private": true,
  "workspaces": [
    "client",
    "server",
    "shared"
  ],
  "scripts": {
    "dev:client": "npm run dev --workspace=client",
    "dev:server": "npm run dev --workspace=server",
    "dev": "concurrently \"npm:dev:*\"",
    "build": "npm run build --workspaces",
    "test": "npm run test --workspaces"
  }
}
```

---

## 🎯 Bonnes pratiques

### Organisation des fichiers
1. **Par fonctionnalité** plutôt que par type
   - ✅ `src/components/player/`
   - ❌ `src/js/`, `src/css/`

2. **Nommage cohérent**
   - Fichiers : `camelCase.js` ou `kebab-case.js`
   - Classes : `PascalCase`
   - Constantes : `UPPER_SNAKE_CASE`

3. **Séparation des responsabilités**
   - UI (components) ≠ Logique (services)
   - Client ≠ Serveur
   - Code métier ≠ Configuration

### Taille des fichiers
- **< 200 lignes** : OK
- **200-400 lignes** : Réfléchir à découper
- **> 400 lignes** : Découper obligatoire

### Imports
```javascript
// Ordre des imports
// 1. Bibliothèques externes
import express from 'express';

// 2. Code partagé
import { EVENTS } from '@shared/constants/events';

// 3. Services
import SignalingServer from './services/signaling/SignalingServer';

// 4. Utilitaires
import logger from './utils/logger';
```

---

## 🚀 Évolution future

### Phase 1 (MVP actuel)
```
client/
  src/
    components/screens/  ← 6 écrans de base
    services/webrtc/     ← P2P basique
server/
  src/services/signaling/ ← WebSocket simple
```

### Phase 2 (Fonctionnalités avancées)
```
client/
  src/
    components/chat/     ← Chat textuel
    services/analytics/  ← Stats de session
server/
  src/
    services/database/   ← Persistance
    services/auth/       ← Authentification
```

### Phase 3 (Multi-utilisateurs)
```
client/
  src/
    components/lobby/    ← Rooms publiques
    services/presence/   ← Gestion présence
server/
  src/
    services/matchmaking/ ← Matching auto
```

---

## 📦 Exemple de découpage d'un composant

### Avant (monolithique)
```
PlayerScreen.js (800 lignes)
```

### Après (modulaire)
```
components/
  screens/
    PlayerScreen.js (100 lignes) ← Orchestration
  player/
    UserProfile.js (50 lignes)
    NowPlaying.js (80 lignes)
    ReactionBubble.js (40 lignes)
    ReactionsPanel.js (60 lignes)
    ProgressBar.js (30 lignes)
```

**Avantages** :
- Lisibilité ++
- Testabilité ++
- Réutilisabilité ++
- Maintenance ++

---

## 🎓 Résumé des principes

1. **Modularité** : Petits fichiers, responsabilités claires
2. **Séparation** : UI / Logique / Config / Tests
3. **Cohérence** : Nommage, structure, organisation
4. **Évolutivité** : Facile d'ajouter des fonctionnalités
5. **Maintenabilité** : Facile de trouver et modifier du code
6. **Collaboration** : Structure claire pour l'équipe

Cette structure est **scalable** et **professionnelle** 🚀
