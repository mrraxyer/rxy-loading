// Get DOM elements
const bgImage = document.getElementById('bgImage');
const music = document.getElementById('music');
const serverNameEl = document.getElementById('server-name');
const welcomeMsgEl = document.getElementById('welcome-message');
const sidebarContentEl = document.getElementById('sidebar-content');
const creditsEl = document.getElementById('credits');
const trackNameEl = document.getElementById('trackName');
const hintEl = document.getElementById('hint');

let soundEnabled = false;
let imageIndex = 0;
let imageInterval;

// Helper to clean paths if necessary
function normalizePath(p) {
    if (!p) return p;
    // Basic cleanup, adjust if your asset path is complex
    return p;
}

function applyConfig() {
    if (typeof CONFIG === 'undefined') {
        console.error('config.js not loaded');
        serverNameEl.textContent = "CONFIGURATION ERROR";
        return;
    }

    serverNameEl.textContent = CONFIG.ServerName || 'Default Server';
    welcomeMsgEl.textContent = CONFIG.WelcomeMessage || 'Welcome to the session.';

    sidebarContentEl.innerHTML = ''; // Clear existing
    if (CONFIG.SidebarInfo && Array.isArray(CONFIG.SidebarInfo)) {
        CONFIG.SidebarInfo.forEach(item => {
            if (item.label && item.value) {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'info-item';

                itemDiv.innerHTML = `
                    <span class="label">${item.label}</span>
                    <span class="value">${item.value}</span>
                `;
                sidebarContentEl.appendChild(itemDiv);
            }
        });
    }

    if (CONFIG.Images && CONFIG.Images.length > 0) {
        // Preload images for smoother transition
        CONFIG.Images.forEach(src => {
            const img = new Image();
            img.src = normalizePath(src);
        });

        // Initial image load
        updateBackgroundImage();

        // Start slideshow if more than 1 image
        if (CONFIG.Images.length > 1) {
            // Change image every 8 seconds
            imageInterval = setInterval(updateBackgroundImage, 8000);
        }
    }

    // 4. Handle Music
    setupMusic();
}

function updateBackgroundImage() {
    // Simple fade effect using CSS transition on opacity
    bgImage.style.opacity = 0;

    setTimeout(() => {
        bgImage.src = normalizePath(CONFIG.Images[imageIndex]);
        bgImage.onload = () => {
            bgImage.style.opacity = 1;
        };
        // Cycle index
        imageIndex = (imageIndex + 1) % CONFIG.Images.length;
    }, 500); // Wait for fade out before swapping src
}


function setupMusic() {
    if (CONFIG.Music && CONFIG.Music.length > 0) {
        // Pick random track
        let randomMusic = CONFIG.Music[Math.floor(Math.random() * CONFIG.Music.length)];
        randomMusic = normalizePath(randomMusic);

        music.src = randomMusic;
        music.volume = CONFIG.Volume || 0.3;
        music.loop = true;
        music.load();

        // Format track name nicely
        const name = randomMusic.split('/').pop().replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        trackNameEl.textContent = name;
        creditsEl.style.display = 'flex'; // Using flex for alignment

        music.play().then(() => {
            soundEnabled = true;
            updateHintText();
        }).catch(err => {
            console.log("Autoplay blocked, waiting for user input.", err);
            soundEnabled = false;
            updateHintText();
        });
    } else {
        hintEl.style.display = 'none'; // Hide hint if no music defined
    }
}

function toggleAudio() {
    if (!music.src) return;

    if (music.paused) {
        music.play();
        soundEnabled = true;
    } else {
        music.pause();
        soundEnabled = false;
    }
    updateHintText();
}

function updateHintText() {
    hintEl.textContent = soundEnabled ? "Press SPACE to mute sound" : "Press SPACE to play sound";
}

// --- Event Listeners ---

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        toggleAudio();
    }
});

// Sometimes FiveM needs an initial interaction to unmute
document.addEventListener('click', () => {
    if (!soundEnabled && music.src && music.paused) {
        toggleAudio();
    }
});

// Initialize on load
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    applyConfig();
} else {
    document.addEventListener('DOMContentLoaded', applyConfig);
}