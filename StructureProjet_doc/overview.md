# Architecture Music Match - Vue d'ensemble

## 📊 Diagramme de flux complet

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           MUSIC MATCH ARCHITECTURE                      │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐                              ┌──────────────────────┐
│   UTILISATEUR 1      │                              │   UTILISATEUR 2      │
│   (Navigateur)       │                              │   (Navigateur)       │
└──────────────────────┘                              └──────────────────────┘
         │                                                      │
         │                                                      │
         ▼                                                      ▼
┌──────────────────────┐                              ┌──────────────────────┐
│   CLIENT APP         │                              │   CLIENT APP         │
│                      │                              │                      │
│  ┌────────────────┐  │                              │  ┌────────────────┐  │
│  │  UI Components │  │                              │  │  UI Components │  │
│  │  - Screens     │  │                              │  │  - Screens     │  │
│  │  - Player      │  │                              │  │  - Player      │  │
│  └────────────────┘  │                              │  └────────────────┘  │
│                      │                              │                      │
│  ┌────────────────┐  │                              │  ┌────────────────┐  │
│  │   Services     │  │                              │  │   Services     │  │
│  │  - WebRTC      │  │◄────────────────────────────►│  │  - WebRTC      │  │
│  │  - Audio       │  │    WebRTC P2P Connection     │  │  - Audio       │  │
│  │  - Room        │  │    (Audio Stream + Data)     │  │  - Room        │  │
│  └────────────────┘  │                              │  └────────────────┘  │
│          │           │                              │          │           │
│          │ WebSocket │                              │          │ WebSocket │
│          ▼           │                              │          ▼           │
└──────────────────────┘                              └──────────────────────┘
         │                                                      │
         │                         ┌────────────────────────────┘
         │                         │
         │                         │
         └─────────────┬───────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  SERVEUR        │
              │  SIGNALING      │
              │                 │
              │  ┌───────────┐  │
              │  │ WebSocket │  │
              │  │  Socket.io│  │
              │  └───────────┘  │
              │                 │
              │  ┌───────────┐  │
              │  │   Room    │  │
              │  │  Registry │  │
              │  └───────────┘  │
              │                 │
              └─────────────────┘
```

## 🔄 Flux de connexion détaillé

```
UTILISATEUR 1 (HOST)                SERVER              UTILISATEUR 2 (GUEST)
      │                               │                          │
      │ 1. Créer Room                 │                          │
      ├──────────────────────────────►│                          │
      │                               │                          │
      │ 2. Code Room (AB12CD)         │                          │
      │◄──────────────────────────────┤                          │
      │                               │                          │
      │                               │  3. Rejoindre (AB12CD)   │
      │                               │◄─────────────────────────┤
      │                               │                          │
      │ 4. User Joined                │  5. Join Success         │
      │◄──────────────────────────────┼─────────────────────────►│
      │                               │                          │
      │ 6. Create Offer (SDP)         │                          │
      ├──────────────────────────────►│                          │
      │                               │  7. Forward Offer        │
      │                               ├─────────────────────────►│
      │                               │                          │
      │                               │  8. Create Answer (SDP)  │
      │                               │◄─────────────────────────┤
      │ 9. Forward Answer             │                          │
      │◄──────────────────────────────┤                          │
      │                               │                          │
      │ 10. ICE Candidates Exchange   │                          │
      │◄─────────────────────────────►│◄────────────────────────►│
      │                               │                          │
      │════════════════════════════════════════════════════════►│
      │          11. WebRTC P2P Connection Established          │
      │◄═══════════════════════════════════════════════════════►│
      │                                                          │
      │      (Server n'est plus nécessaire pour le stream)      │
      │                                                          │
```

## 🎵 Flux de session musicale

```
USER 1                                                    USER 2
  │                                                         │
  │ 1. Sélectionne chansons                                │
  │ ─────────────────────────►                             │
  │                           DataChannel                   │
  │                           "songs-selected"              │
  │                                                         │
  │                                    2. Sélectionne aussi │
  │                           ◄─────────────────────────────│
  │                           "songs-selected"              │
  │                                                         │
  │ 3. Clic "Démarrer"                                     │
  │                                                         │
  │ 4. Crée Queue Aléatoire                                │
  │    [Song1(U1), Song2(U2), Song3(U1)...]                │
  │                                                         │
  │ 5. Envoie Queue                                        │
  │ ────────────────────────────────────────────────────►  │
  │                                                         │
  │ 6. Joue Song1                                          │
  │ ════════════════════►                                  │
  │   Audio Stream P2P                                     │
  │                                      7. Écoute Song1    │
  │                                      8. Envoie Réaction │
  │ ◄────────────────────────────────────────────────────  │
  │                          "🔥 J'adore"                   │
  │                                                         │
  │                                      9. Joue Song2      │
  │                                  ◄═══════════════════  │
  │ 10. Écoute Song2                   Audio Stream P2P    │
  │                                                         │
  │ ... alternance jusqu'à fin de queue ...                │
  │                                                         │
  │ 11. Fin de session                                     │
  │ ────────────────────────────────────────────────────►  │
  │                           Affichage historique          │
  │ ◄────────────────────────────────────────────────────  │
```

## 📦 Modules et responsabilités

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT ARCHITECTURE                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  PRESENTATION LAYER (UI)                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Screens: Home, Create, Join, Selection, Player       │  │
│  │ Components: Buttons, Inputs, Profiles, Reactions     │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  BUSINESS LOGIC LAYER                                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Services:                                            │  │
│  │  - RoomManager:  Gestion rooms                      │  │
│  │  - QueueManager: Gestion files d'attente           │  │
│  │  - SessionManager: Gestion sessions                │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  COMMUNICATION LAYER                                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ WebRTC Services:                                     │  │
│  │  - PeerConnection: P2P connection                   │  │
│  │  - DataChannel: Messages                            │  │
│  │  - AudioStream: Streaming audio                     │  │
│  │  - SignalingClient: WebSocket client                │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  AUDIO LAYER                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Audio Services:                                      │  │
│  │  - AudioPlayer: Lecture fichiers locaux            │  │
│  │  - FileReader: Accès fichiers système              │  │
│  │  - AudioAnalyzer: Analyse audio (optionnel)        │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     SERVER ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  API LAYER                                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Routes: Health check, Room creation                 │  │
│  │ Controllers: Request handling                        │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  WEBSOCKET LAYER                                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ SignalingServer: WebRTC signaling                   │  │
│  │  - Gestion des événements Socket.io                │  │
│  │  - Transmission Offer/Answer/ICE                    │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  BUSINESS LAYER                                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ RoomRegistry: Registre des rooms actives           │  │
│  │ RoomService: Logique de gestion des rooms          │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  DATA LAYER (Futur)                                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Database: Persistance (sessions, stats)            │  │
│  │ Cache: Redis pour rooms actives                    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 🔐 Sécurité et considérations

```
┌─────────────────────────────────────────┐
│         COUCHES DE SÉCURITÉ             │
├─────────────────────────────────────────┤
│                                         │
│  1. HTTPS (TLS/SSL)                    │
│     └─ Obligatoire pour WebRTC         │
│                                         │
│  2. CORS (Cross-Origin)                │
│     └─ Origines autorisées             │
│                                         │
│  3. Rate Limiting                      │
│     └─ Limite création rooms           │
│                                         │
│  4. Validation entrées                 │
│     └─ Code room, fichiers audio       │
│                                         │
│  5. Timeout rooms                      │
│     └─ Nettoyage auto 1h               │
│                                         │
└─────────────────────────────────────────┘
```

## 📈 Scalabilité future

```
PHASE 1 (MVP)         PHASE 2             PHASE 3
     │                    │                   │
     │                    │                   │
  2 Users            Persistance        Multi-rooms
     │                    │                   │
     │               ┌────▼─────┐       ┌────▼─────┐
     │               │ Database │       │  Redis   │
     │               │ (MongoDB)│       │  Cluster │
     │               └──────────┘       └──────────┘
     │                    │                   │
┌────▼─────┐        ┌────▼─────┐       ┌────▼─────┐
│ 1 Server │   ───► │ Multiple │  ───► │ Load     │
│          │        │ Servers  │       │ Balancer │
└──────────┘        └──────────┘       └──────────┘
                                             │
                                       ┌─────▼──────┐
                                       │ Microserv. │
                                       │ - Auth     │
                                       │ - Rooms    │
                                       │ - Analytics│
                                       └────────────┘
```
