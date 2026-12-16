const game = document.getElementById("game");
const player = document.getElementById("player");
const livesDisplay = document.getElementById("lives");
const scoreDisplay = document.getElementById("score");
const bgMusic = document.getElementById("bg-music");
let musicStarted = false;
const startScreen = document.getElementById("start-screen");
const startBtn = document.getElementById("start-btn");

let gameStarted = false;

function startGame() {
    if (gameStarted) return;
    gameStarted = true;
    isGameOver = false;

    if (startScreen) {
        startScreen.style.display = "none";
    }

    // Musik direkt beim Starten freischalten/abspielen
    startMusic();

    // Ersten Item-Spawn starten
    clearTimeout(spawnTimeout);
    spawnTimeout = setTimeout(spawnItem, spawnDelay);
}

if (startBtn) {
    startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        startGame();
    });
}

// Soundeffekt für jedes eingesammelte/berührte Item
const collectSound = new Audio("Audio/collect.mp3");
const loserSound = new Audio("Audio/loser.mp3"); // Pfad ggf. auf "IMG/loser.mp3" oder "loser.mp3" anpassen
collectSound.preload = "auto";
loserSound.preload = "auto";

function playSound(audio) {
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {});
}


function startMusic() {
    if (!bgMusic || musicStarted) return;
    bgMusic.volume = 0.35;
    bgMusic.play().then(() => {
        musicStarted = true;
    }).catch(() => {});
}

// Startet sofort, sobald der Spieler den Finger aufsetzt oder bewegt
window.addEventListener("touchstart", startMusic, { passive: true });
window.addEventListener("touchend", startMusic, { passive: true });
window.addEventListener("click", startMusic);

let count = 0;
let lives = 3;
let isGameOver = false;
let moodTimeout = null;
let spawnTimeout = null;

// Schwierigkeitsgrad-Werte (werden mit der Zeit schrittweise schwerer)
let fallSpeed = 5;
let spawnDelay = 1000;
let cubeChance = 0.25;

const MAX_FALL_SPEED = 13;
const MIN_SPAWN_DELAY = 350;
const MAX_CUBE_CHANCE = 0.5;

let playerX = window.innerWidth / 2;

function updateHUD() {
    livesDisplay.textContent = "❤️".repeat(lives) + "🖤".repeat(3 - lives);
    scoreDisplay.textContent = "Punkte: " + count;
}
updateHUD();

function setPlayerMood(imagePath, duration = 1000) {
    player.style.backgroundImage = `url('${imagePath}')`;
    clearTimeout(moodTimeout);

    moodTimeout = setTimeout(() => {
        if (!isGameOver) {
            player.style.backgroundImage = "url('IMG/Erkan.png')";
        }
    }, duration);
}

// Alle 3 Sekunden Schwierigkeit leicht anziehen
const difficultyInterval = setInterval(() => {
    if (isGameOver) {
        clearInterval(difficultyInterval);
        return;
    }

    fallSpeed = Math.min(MAX_FALL_SPEED, +(fallSpeed + 0.35).toFixed(2));
    spawnDelay = Math.max(MIN_SPAWN_DELAY, Math.round(spawnDelay * 0.95));
    cubeChance = Math.min(MAX_CUBE_CHANCE, +(cubeChance + 0.02).toFixed(2));
}, 3000);

game.addEventListener("touchmove", (event) => {
    if (isGameOver) return;

    playerX = event.touches[0].clientX;

    const maxX = game.offsetWidth - player.offsetWidth;
    let x = playerX - player.offsetWidth / 2;

    if (x < 0) x = 0;
    if (x > maxX) x = maxX;

    player.style.left = x + "px";
});

function spawnItem() {
    if (isGameOver) return;

    const item = document.createElement("div");
    const isCube = Math.random() < cubeChance;

    item.classList.add("item");
    if (isCube) {
        item.classList.add("cube");
        item.dataset.type = "cube";
        item.style.backgroundImage = "url('IMG/Item_bad.png')";
    } else {
        item.dataset.type = "normal";
        item.style.backgroundImage = "url('IMG/Item_good.png')";
    }

    item.style.left = Math.random() * (game.offsetWidth - 50) + "px";
    item.style.top = "-50px";
    game.appendChild(item);
    moveItem(item);

    spawnTimeout = setTimeout(spawnItem, spawnDelay);
}

function triggerGameOver() {
    isGameOver = true;
    clearTimeout(spawnTimeout);
    clearInterval(difficultyInterval);
    clearTimeout(moodTimeout);

    playSound(loserSound);

    document.querySelectorAll(".item").forEach((el) => el.remove());

    const gameOverScreen = document.createElement("div");
    gameOverScreen.id = "game-over";
    gameOverScreen.innerHTML = `
        <h2>Verloren!</h2>
        <p>Deine Punkte: ${count}</p>
        <button onclick="location.reload()">Neu starten</button>
    `;
    game.appendChild(gameOverScreen);
}

function moveItem(item) {
    let y = -50;
    const isCube = item.dataset.type === "cube";

    const interval = setInterval(() => {
        if (isGameOver) {
            clearInterval(interval);
            return;
        }

        y += fallSpeed;
        item.style.top = y + "px";

        const itemRect = item.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left &&
            itemRect.top < playerRect.bottom &&
            itemRect.bottom > playerRect.top
        ) {
            playSound(collectSound);

            if (isCube) {
                lives--;
                updateHUD();
                setPlayerMood("IMG/Erkan_bad.png", 1000);

                item.remove();
                clearInterval(interval);

                if (lives <= 0) {
                    lives = 0;
                    updateHUD();
                    triggerGameOver();
                }
            } else {
                setPlayerMood("IMG/Erkan_good.png", 1000);

                item.remove();
                clearInterval(interval);

                count++;
                updateHUD();
            }
        }

        if (y > game.offsetHeight) {
            item.remove();
            clearInterval(interval);
        }
    }, 20);
}
const muteBtn = document.getElementById("mute-btn");
let isMuted = false;

function applyMuteState() {
    if (bgMusic) {
        bgMusic.muted = isMuted;
    }
    if (typeof collectSound !== "undefined" && collectSound) {
        collectSound.muted = isMuted;
    }
    if (typeof loserSound !== "undefined" && loserSound) {
        loserSound.muted = isMuted;
    }
    if (muteBtn) {
        muteBtn.classList.toggle("muted", isMuted);
    }
}

if (muteBtn) {
    muteBtn.addEventListener("touchstart", (e) => {
        e.stopPropagation();
    }, { passive: true });

    muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        isMuted = !isMuted;
        applyMuteState();

        if (!isMuted && !musicStarted) {
            startMusic();
        }
    });
}

spawnTimeout = setTimeout(spawnItem, spawnDelay);