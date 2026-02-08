# Music Match - Prototype Vanilla JS

## 🎵 Description
Application de partage de musique en live entre deux personnes, développée en JavaScript Vanilla avec WebRTC.

## 📋 Fonctionnalités actuelles

### ✅ Implémenté
- Interface en deux colonnes (utilisateur 1 vs utilisateur 2)
- Création et jointure de room avec code
- Sélection de fichiers audio locaux
- Interface de lecture avec profils animés
- Système de réactions rapides (emojis)
- Historique de session
- Design minimaliste et sobre

### ⚠️ Limitations du prototype
**Ce prototype est une démonstration fonctionnelle mais nécessite des améliorations pour être pleinement opérationnel :**

1. **Pas de serveur de signaling réel** : Le code WebRTC est présent mais la connexion P2P entre deux navigateurs différents nécessite un serveur WebSocket pour le signaling. Actuellement, c'est simulé.

2. **Streaming audio simplifié** : Le streaming P2P d'audio fonctionne en local mais peut avoir des problèmes de synchronisation en conditions réelles.

3. **Pas de gestion réseau avancée** : Pas de reconnexion automatique, pas de gestion de la qualité réseau variable.

## 🚀 Comment tester le prototype

### Test en local (même navigateur)
1. Ouvrez `index.html` dans votre navigateur
2. Explorez l'interface et les différents écrans
3. Testez la sélection de fichiers audio

### Pour un test P2P réel (nécessite des modifications)
Vous aurez besoin de :

1. **Un serveur de signaling WebSocket**
   - Exemple avec Node.js + Socket.io
   - Hébergez-le sur Glitch, Heroku, ou votre propre serveur
   - Remplacez la constante `SIGNALING_SERVER` dans `app.js`

2. **HTTPS obligatoire**
   - WebRTC nécessite HTTPS (sauf sur localhost)
   - Utilisez ngrok, Netlify, ou GitHub Pages

## 📁 Structure des fichiers

```
music-match/
├── index.html      # Structure HTML de l'app
├── style.css       # Design minimaliste sobre
├── app.js          # Logique JavaScript + WebRTC
└── README.md       # Ce fichier
```

## 🛠️ Technologies utilisées

- **HTML5** : Structure
- **CSS3** : Design avec animations
- **JavaScript Vanilla** : Logique applicative
- **WebRTC** : Streaming P2P audio
- **Web Audio API** : Manipulation de fichiers audio

## 🔧 Prochaines étapes pour un MVP complet

1. **Implémenter un vrai serveur de signaling**
   ```javascript
   // Exemple avec Socket.io côté serveur
   io.on('connection', (socket) => {
     socket.on('join-room', (roomCode) => {
       socket.join(roomCode);
     });
     
     socket.on('signal', (data) => {
       socket.to(data.roomCode).emit('signal', data);
     });
   });
   ```

2. **Améliorer la synchronisation audio**
   - Utiliser des timestamps précis
   - Implémenter un buffer de synchronisation
   - Gérer le décalage réseau

3. **Gérer la persistance**
   - LocalStorage pour sauvegarder les sessions
   - Option de sauvegarde d'historique

4. **Ajouter des fonctionnalités**
   - Chat textuel complet
   - Téléchargement de l'historique en image
   - Support de plusieurs formats audio
   - Mode "room publique" avec plusieurs personnes

5. **Optimiser les performances**
   - Compression audio adaptative
   - Gestion de la bande passante
   - Reconnexion automatique

## 🎨 Personnalisation

### Changer les couleurs
Dans `style.css`, modifiez :
```css
/* Couleur principale */
.btn-primary {
    background: #4a9eff; /* Changez cette couleur */
}

/* Fond */
body {
    background: #1a1a1a; /* Couleur de fond */
}
```

### Modifier les réactions
Dans `index.html`, section `.reactions-panel` :
```html
<button class="reaction-btn" data-reaction="🔥 J'adore">🔥 J'adore</button>
<!-- Ajoutez vos propres réactions -->
```

## 📝 Notes importantes

- **Navigateurs compatibles** : Chrome, Firefox, Edge, Safari (dernières versions)
- **Permissions requises** : Accès aux fichiers audio locaux
- **Taille des fichiers** : Limitée par la mémoire du navigateur
- **Formats supportés** : MP3, WAV, OGG, etc. (dépend du navigateur)

## 🐛 Débogage

Ouvrez la console développeur (F12) pour voir :
- Les logs de connexion WebRTC
- Les messages échangés via data channel
- Les erreurs éventuelles

## 📄 Licence

Ce prototype est libre d'utilisation pour apprentissage et développement personnel.

---

**Bon développement ! 🎵**
