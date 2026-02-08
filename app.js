// ==================== CONFIGURATION ====================
const SIGNALING_SERVER = 'wss://music-match-signaling.glitch.me'; // À remplacer par votre serveur
const ICE_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

// ==================== ÉTAT GLOBAL ====================
let state = {
    roomCode: null,
    isHost: false,
    isConnected: false,
    mySongs: [],
    otherUserSongs: [],
    currentPlayer: null, // 'user1' ou 'user2'
    playQueue: [], // [{user: 'user1', song: {...}}, ...]
    currentSongIndex: 0,
    sessionHistory: [],
    sessionStartTime: null
};

// WebRTC
let peerConnection = null;
let dataChannel = null;
let localStream = null;
let ws = null;

// ==================== ÉLÉMENTS DOM ====================
const screens = {
    home: document.getElementById('home-screen'),
    create: document.getElementById('create-screen'),
    join: document.getElementById('join-screen'),
    selection: document.getElementById('selection-screen'),
    player: document.getElementById('player-screen'),
    history: document.getElementById('history-screen')
};

// ==================== NAVIGATION ====================
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// ==================== GÉNÉRATION CODE ROOM ====================
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// ==================== WEBSOCKET (SIGNALING) ====================
function connectToSignalingServer() {
    return new Promise((resolve, reject) => {
        // Pour ce prototype, on utilise une connexion P2P simplifiée sans serveur
        // Dans une vraie app, vous auriez besoin d'un serveur WebSocket
        // Pour l'instant, on simule la connexion
        console.log('Connexion au serveur de signaling...');
        
        // Simulation : on résout directement
        setTimeout(() => {
            console.log('Connecté au serveur de signaling (simulé)');
            resolve();
        }, 500);
    });
}

// ==================== WEBRTC ====================
async function createPeerConnection() {
    peerConnection = new RTCPeerConnection(ICE_SERVERS);

    // Gestion des événements ICE
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            console.log('ICE candidate:', event.candidate);
            sendSignalingMessage({
                type: 'ice-candidate',
                candidate: event.candidate
            });
        }
    };

    // Gestion de la réception du stream audio
    peerConnection.ontrack = (event) => {
        console.log('Stream reçu:', event.streams[0]);
        const remoteAudio = document.getElementById('remote-audio');
        remoteAudio.srcObject = event.streams[0];
        remoteAudio.play();
    };

    // Gestion de la connexion
    peerConnection.onconnectionstatechange = () => {
        console.log('État de connexion:', peerConnection.connectionState);
        if (peerConnection.connectionState === 'connected') {
            updateConnectionStatus(true);
            state.isConnected = true;
        } else if (peerConnection.connectionState === 'disconnected' || 
                   peerConnection.connectionState === 'failed') {
            updateConnectionStatus(false);
            state.isConnected = false;
        }
    };

    // Créer un data channel pour les messages (réactions, métadonnées)
    if (state.isHost) {
        dataChannel = peerConnection.createDataChannel('musicMatch');
        setupDataChannel();
    } else {
        peerConnection.ondatachannel = (event) => {
            dataChannel = event.channel;
            setupDataChannel();
        };
    }
}

function setupDataChannel() {
    dataChannel.onopen = () => {
        console.log('Data channel ouvert');
        updateConnectionStatus(true);
        state.isConnected = true;
    };

    dataChannel.onmessage = (event) => {
        const message = JSON.parse(event.data);
        handleDataChannelMessage(message);
    };

    dataChannel.onclose = () => {
        console.log('Data channel fermé');
        updateConnectionStatus(false);
    };
}

function handleDataChannelMessage(message) {
    console.log('Message reçu via data channel:', message);
    
    switch (message.type) {
        case 'reaction':
            showReaction(message.reaction, false);
            break;
        case 'songs-selected':
            state.otherUserSongs = message.songs;
            updateOtherUserStatus(true);
            checkIfBothReady();
            break;
        case 'start-session':
            startPlayingSession(message.queue, message.firstPlayer);
            break;
        case 'song-added':
            // L'autre utilisateur a ajouté une chanson pendant la lecture
            state.otherUserSongs.push(message.song);
            break;
        case 'quit-room':
            handleOtherUserQuit();
            break;
    }
}

function sendDataChannelMessage(message) {
    if (dataChannel && dataChannel.readyState === 'open') {
        dataChannel.send(JSON.stringify(message));
    }
}

function sendSignalingMessage(message) {
    // Dans un vrai scénario, ceci enverrait via WebSocket au serveur
    // Pour ce prototype, on simule juste
    console.log('Message de signaling (simulé):', message);
}

// ==================== STREAMING AUDIO ====================
async function streamAudioFile(file) {
    try {
        // Créer un stream audio à partir du fichier
        const arrayBuffer = await file.arrayBuffer();
        const audioContext = new AudioContext();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        
        // Créer une source
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        
        // Créer un MediaStreamDestination pour WebRTC
        const destination = audioContext.createMediaStreamDestination();
        source.connect(destination);
        
        // Ajouter le stream à la peer connection
        destination.stream.getTracks().forEach(track => {
            peerConnection.addTrack(track, destination.stream);
        });
        
        // Jouer localement aussi
        const localAudio = document.getElementById('local-audio');
        localAudio.src = URL.createObjectURL(file);
        
        // Démarrer la lecture
        source.start(0);
        await localAudio.play();
        
        // Gérer la fin de lecture
        return new Promise((resolve) => {
            localAudio.onended = () => {
                resolve();
            };
        });
    } catch (error) {
        console.error('Erreur lors du streaming audio:', error);
        alert('Erreur lors de la lecture du fichier audio');
    }
}

// ==================== GESTION UI ====================
function updateConnectionStatus(connected) {
    const statusDiv = document.getElementById('connection-status');
    const statusText = statusDiv.querySelector('.status-text');
    
    if (connected) {
        statusDiv.classList.add('connected');
        statusText.textContent = 'Connecté';
        
        // Passer à l'écran de sélection après connexion
        setTimeout(() => {
            showScreen('player');
        }, 1000);
    } else {
        statusDiv.classList.remove('connected');
        statusText.textContent = 'Non connecté';
    }
}

function updateOtherUserStatus(ready) {
    const statusElement = document.getElementById('other-user-ready-status');
    if (ready) {
        statusElement.textContent = '✓ L\'autre utilisateur est prêt';
        statusElement.parentElement.classList.add('ready');
    } else {
        statusElement.textContent = 'L\'autre utilisateur sélectionne ses chansons...';
        statusElement.parentElement.classList.remove('ready');
    }
}

function checkIfBothReady() {
    const startBtn = document.getElementById('start-session-btn');
    if (state.mySongs.length > 0 && state.otherUserSongs.length > 0) {
        startBtn.disabled = false;
    }
}

function displayMySongs() {
    const listElement = document.getElementById('my-songs-list');
    const countElement = document.getElementById('my-songs-count');
    
    countElement.textContent = state.mySongs.length;
    
    if (state.mySongs.length === 0) {
        listElement.innerHTML = '<p style="color: #666; text-align: center; padding: 1rem;">Aucune chanson sélectionnée</p>';
        return;
    }
    
    listElement.innerHTML = state.mySongs.map((song, index) => `
        <div class="song-item">
            <div class="song-info">
                <div class="song-title">${song.name}</div>
                <div class="song-artist">Fichier local</div>
            </div>
            <button class="remove-song-btn" onclick="removeSong(${index})">×</button>
        </div>
    `).join('');
}

function removeSong(index) {
    state.mySongs.splice(index, 1);
    displayMySongs();
    document.getElementById('start-session-btn').disabled = state.mySongs.length === 0;
}

function showReaction(reaction, isMine) {
    const bubbleId = isMine ? 'user1-reaction' : 'user2-reaction';
    const bubble = document.getElementById(bubbleId);
    
    bubble.textContent = reaction;
    bubble.classList.add('show');
    
    setTimeout(() => {
        bubble.classList.remove('show');
    }, 3000);
}

function updateNowPlaying(user, song) {
    const nowPlayingDiv = document.getElementById(`${user}-nowplaying`);
    const profileWrapper = document.getElementById(`${user}-profile`);
    
    if (song) {
        nowPlayingDiv.innerHTML = `
            <div class="song-title">${song.name}</div>
            <div class="song-artist">En lecture...</div>
            <div class="playing-indicator">● EN LECTURE</div>
            <div class="progress-bar">
                <div class="progress-fill" id="${user}-progress"></div>
            </div>
        `;
        profileWrapper.classList.add('playing');
    } else {
        nowPlayingDiv.innerHTML = '<p class="status-text">En attente...</p>';
        profileWrapper.classList.remove('playing');
    }
}

// ==================== LOGIQUE MÉTIER ====================
async function handleFileSelection(files) {
    for (let file of files) {
        if (file.type.startsWith('audio/')) {
            state.mySongs.push({
                name: file.name.replace(/\.[^/.]+$/, ""), // Enlever l'extension
                file: file
            });
        }
    }
    
    displayMySongs();
    
    if (state.mySongs.length > 0) {
        // Notifier l'autre utilisateur
        sendDataChannelMessage({
            type: 'songs-selected',
            songs: state.mySongs.map(s => ({ name: s.name })) // Pas le fichier, juste le nom
        });
        
        checkIfBothReady();
    }
}

function createPlayQueue() {
    const queue = [];
    const maxLength = Math.max(state.mySongs.length, state.otherUserSongs.length);
    
    for (let i = 0; i < maxLength; i++) {
        if (i < state.mySongs.length) {
            queue.push({ user: 'user1', song: state.mySongs[i] });
        }
        if (i < state.otherUserSongs.length) {
            queue.push({ user: 'user2', song: state.otherUserSongs[i] });
        }
    }
    
    return queue;
}

async function startPlayingSession(queue = null, firstPlayer = null) {
    showScreen('player');
    state.sessionStartTime = new Date();
    
    if (state.isHost) {
        // L'hôte crée la queue et désigne le premier joueur
        state.playQueue = createPlayQueue();
        
        // Mélanger pour désigner aléatoirement qui commence
        const firstIndex = Math.random() < 0.5 ? 0 : 1;
        if (state.playQueue[firstIndex].user === 'user2') {
            // Inverser les deux premiers si user2 commence
            [state.playQueue[0], state.playQueue[1]] = [state.playQueue[1], state.playQueue[0]];
        }
        
        // Envoyer la queue à l'autre utilisateur
        sendDataChannelMessage({
            type: 'start-session',
            queue: state.playQueue.map(item => ({
                user: item.user,
                song: { name: item.song.name }
            })),
            firstPlayer: state.playQueue[0].user
        });
        
        await playNextSong();
    } else {
        // L'invité reçoit la queue
        state.playQueue = queue;
        await playNextSong();
    }
}

async function playNextSong() {
    if (state.currentSongIndex >= state.playQueue.length) {
        // Fin de session
        endSession();
        return;
    }
    
    const currentItem = state.playQueue[state.currentSongIndex];
    state.currentPlayer = currentItem.user;
    
    // Mettre à jour l'affichage
    if (currentItem.user === 'user1') {
        updateNowPlaying('user1', currentItem.song);
        updateNowPlaying('user2', null);
        
        // C'est moi qui joue
        if (currentItem.song.file) {
            await streamAudioFile(currentItem.song.file);
        }
    } else {
        updateNowPlaying('user1', null);
        updateNowPlaying('user2', currentItem.song);
        
        // L'autre joue, j'écoute (le stream arrive via WebRTC)
    }
    
    // Ajouter à l'historique
    state.sessionHistory.push({
        song: currentItem.song.name,
        user: currentItem.user,
        reactions: []
    });
    
    // Passer à la chanson suivante
    state.currentSongIndex++;
    
    // Attendre quelques secondes puis jouer la suivante
    setTimeout(() => {
        playNextSong();
    }, 3000); // Délai de transition
}

function endSession() {
    showScreen('history');
    
    // Afficher les infos de session
    const sessionDate = state.sessionStartTime;
    const duration = Math.floor((new Date() - sessionDate) / 1000 / 60);
    
    document.getElementById('session-date').textContent = 
        sessionDate.toLocaleDateString() + ' à ' + sessionDate.toLocaleTimeString();
    document.getElementById('session-duration').textContent = duration + ' min';
    
    // Afficher l'historique
    const historyDiv = document.getElementById('songs-history');
    historyDiv.innerHTML = state.sessionHistory.map((item, index) => `
        <div class="history-item">
            <div class="history-song-title">${index + 1}. ${item.song}</div>
            <div class="history-user">Joué par @${item.user === 'user1' ? 'Vous' : 'Invité'}</div>
            ${item.reactions.length > 0 ? 
                `<div class="history-reactions">💬 ${item.reactions.join(', ')}</div>` : 
                ''}
        </div>
    `).join('');
}

function handleOtherUserQuit() {
    alert('L\'autre utilisateur a quitté la room');
    resetApp();
}

function resetApp() {
    // Fermer les connexions
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    if (dataChannel) {
        dataChannel.close();
        dataChannel = null;
    }
    
    // Réinitialiser l'état
    state = {
        roomCode: null,
        isHost: false,
        isConnected: false,
        mySongs: [],
        otherUserSongs: [],
        currentPlayer: null,
        playQueue: [],
        currentSongIndex: 0,
        sessionHistory: [],
        sessionStartTime: null
    };
    
    showScreen('home');
}

// ==================== ÉVÉNEMENTS ====================
document.getElementById('create-room-btn').addEventListener('click', async () => {
    state.roomCode = generateRoomCode();
    state.isHost = true;
    
    document.getElementById('room-code').textContent = state.roomCode;
    showScreen('create');
    
    await connectToSignalingServer();
    await createPeerConnection();
    
    // Créer une offre
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    
    sendSignalingMessage({
        type: 'offer',
        offer: offer,
        roomCode: state.roomCode
    });
    
    // Simulation : après 2 secondes, on simule une connexion réussie
    setTimeout(() => {
        updateConnectionStatus(true);
    }, 2000);
});

document.getElementById('join-room-btn').addEventListener('click', () => {
    showScreen('join');
});

document.getElementById('back-btn').addEventListener('click', () => {
    showScreen('home');
});

document.getElementById('join-submit-btn').addEventListener('click', async () => {
    const code = document.getElementById('join-code-input').value.toUpperCase();
    
    if (code.length !== 6) {
        alert('Le code doit contenir 6 caractères');
        return;
    }
    
    state.roomCode = code;
    state.isHost = false;
    
    await connectToSignalingServer();
    await createPeerConnection();
    
    // Dans un vrai scénario, on recevrait l'offre du serveur
    // Pour ce prototype, on simule
    setTimeout(() => {
        updateConnectionStatus(true);
    }, 2000);
});

document.getElementById('copy-code-btn').addEventListener('click', () => {
    navigator.clipboard.writeText(state.roomCode);
    alert('Code copié !');
});

document.getElementById('browse-files-btn').addEventListener('click', () => {
    document.getElementById('file-input').click();
});

document.getElementById('file-input').addEventListener('change', (e) => {
    handleFileSelection(e.target.files);
});

document.getElementById('start-session-btn').addEventListener('click', () => {
    startPlayingSession();
});

document.getElementById('show-reactions-btn').addEventListener('click', () => {
    const panel = document.getElementById('reactions-panel');
    panel.classList.toggle('show');
});

document.querySelectorAll('.reaction-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const reaction = btn.dataset.reaction;
        
        // Afficher ma réaction
        showReaction(reaction, true);
        
        // Envoyer à l'autre utilisateur
        sendDataChannelMessage({
            type: 'reaction',
            reaction: reaction
        });
        
        // Ajouter à l'historique de la chanson en cours
        if (state.sessionHistory.length > 0) {
            state.sessionHistory[state.sessionHistory.length - 1].reactions.push(reaction);
        }
        
        // Fermer le panneau
        document.getElementById('reactions-panel').classList.remove('show');
    });
});

document.getElementById('quit-room-btn').addEventListener('click', () => {
    if (confirm('Voulez-vous vraiment quitter la room ?')) {
        sendDataChannelMessage({ type: 'quit-room' });
        endSession();
    }
});

document.getElementById('close-history-btn').addEventListener('click', () => {
    resetApp();
});

// Autoriser l'ajout de chansons pendant la lecture
document.getElementById('user1-add-song').addEventListener('click', () => {
    document.getElementById('file-input').click();
});

document.getElementById('user2-add-song').addEventListener('click', () => {
    // L'utilisateur 2 ne peut pas ajouter de chansons pour nous
    alert('Cette fonctionnalité permet à l\'autre utilisateur d\'ajouter ses propres chansons');
});

// ==================== LOG INITIAL ====================
console.log('Music Match - Application chargée');
console.log('Pour tester en local, ouvrez cette page dans deux onglets différents');
