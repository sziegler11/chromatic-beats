// === Pixel Animation Background ===
const canvas = document.getElementById('pixel-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Pixel cluster system
const clusters = [];
const maxClusters = 8;

// Comet system
const comets = [];
const maxComets = 4;

class Comet {
    constructor() {
        this.reset();
    }

    reset() {
        // Start from a random edge
        const edge = Math.floor(Math.random() * 4);
        const speed = 3 + Math.random() * 4;

        if (edge === 0) { // top
            this.x = Math.random() * canvas.width;
            this.y = -10;
            this.vx = (Math.random() - 0.5) * 3;
            this.vy = speed;
        } else if (edge === 1) { // right
            this.x = canvas.width + 10;
            this.y = Math.random() * canvas.height;
            this.vx = -speed;
            this.vy = (Math.random() - 0.5) * 3;
        } else if (edge === 2) { // bottom
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 10;
            this.vx = (Math.random() - 0.5) * 3;
            this.vy = -speed;
        } else { // left
            this.x = -10;
            this.y = Math.random() * canvas.height;
            this.vx = speed;
            this.vy = (Math.random() - 0.5) * 3;
        }

        this.trail = [];
        this.trailLength = 12 + Math.floor(Math.random() * 8);
        this.size = Math.random() < 0.3 ? 3 : 2;
        this.alive = true;
    }

    update() {
        // Store trail position
        this.trail.unshift({ x: this.x, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.pop();
        }

        this.x += this.vx;
        this.y += this.vy;

        // Check if off screen
        const margin = 50;
        if (this.x < -margin || this.x > canvas.width + margin ||
            this.y < -margin || this.y > canvas.height + margin) {
            this.alive = false;
        }
    }

    draw() {
        // Draw trail
        this.trail.forEach((pos, i) => {
            const alpha = (1 - i / this.trail.length) * 0.8;
            const size = Math.max(1, this.size - Math.floor(i / 4));
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.fillRect(Math.floor(pos.x), Math.floor(pos.y), size, size);
        });

        // Draw head (brighter)
        ctx.fillStyle = 'rgba(255, 255, 255, 1)';
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.size, this.size);
    }
}

class Pixel {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = 1;
        this.decay = 0.006 + Math.random() * 0.01;
        this.size = Math.random() < 0.4 ? 3 : 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.life -= this.decay;
    }

    draw() {
        const alpha = this.life;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.size, this.size);
    }
}

class Cluster {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.pixels = [];
        this.phase = 'gather'; // gather, dance, explode, fade
        this.timer = 0;
        this.gatherDuration = 60 + Math.random() * 40;
        this.danceDuration = 120 + Math.random() * 80;
        this.spawnPixels();
    }

    spawnPixels() {
        const count = 15 + Math.floor(Math.random() * 20);
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 40 + Math.random() * 70;
            const px = this.x + Math.cos(angle) * dist;
            const py = this.y + Math.sin(angle) * dist;
            this.pixels.push({
                x: px,
                y: py,
                homeX: this.x + (Math.random() - 0.5) * 30,
                homeY: this.y + (Math.random() - 0.5) * 30,
                vx: 0,
                vy: 0,
                offset: Math.random() * Math.PI * 2,
                size: Math.random() < 0.4 ? 3 : 2
            });
        }
    }

    update() {
        this.timer++;

        if (this.phase === 'gather') {
            // Pixels drift toward center
            this.pixels.forEach(p => {
                const dx = p.homeX - p.x;
                const dy = p.homeY - p.y;
                p.vx += dx * 0.02;
                p.vy += dy * 0.02;
                p.vx *= 0.9;
                p.vy *= 0.9;
                p.x += p.vx;
                p.y += p.vy;
            });
            if (this.timer > this.gatherDuration) {
                this.phase = 'dance';
                this.timer = 0;
            }
        } else if (this.phase === 'dance') {
            // Pixels orbit and jitter around center
            const time = this.timer * 0.03;
            this.pixels.forEach(p => {
                const wobbleX = Math.sin(time + p.offset) * 3;
                const wobbleY = Math.cos(time * 1.3 + p.offset) * 3;
                const dx = (p.homeX + wobbleX) - p.x;
                const dy = (p.homeY + wobbleY) - p.y;
                p.vx += dx * 0.08;
                p.vy += dy * 0.08;
                p.vx *= 0.85;
                p.vy *= 0.85;
                p.x += p.vx;
                p.y += p.vy;
            });
            if (this.timer > this.danceDuration) {
                this.phase = 'explode';
                this.timer = 0;
                // Give pixels outward velocity
                this.pixels.forEach(p => {
                    const angle = Math.atan2(p.y - this.y, p.x - this.x) + (Math.random() - 0.5) * 0.5;
                    const speed = 2.5 + Math.random() * 3;
                    p.vx = Math.cos(angle) * speed;
                    p.vy = Math.sin(angle) * speed;
                    p.life = 1;
                    p.decay = 0.008 + Math.random() * 0.012;
                });
            }
        } else if (this.phase === 'explode') {
            // Pixels fly outward and fade
            this.pixels.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.98;
                p.vy *= 0.98;
                p.life -= p.decay;
            });
            this.pixels = this.pixels.filter(p => p.life > 0);
            if (this.pixels.length === 0) {
                this.phase = 'dead';
            }
        }
    }

    draw() {
        this.pixels.forEach(p => {
            let alpha;
            if (this.phase === 'gather') {
                alpha = Math.min(1, this.timer / 20) * 0.9;
            } else if (this.phase === 'dance') {
                alpha = 0.85 + Math.sin(this.timer * 0.1 + p.offset) * 0.15;
            } else {
                alpha = p.life;
            }
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
        });
    }

    isDead() {
        return this.phase === 'dead';
    }
}

function spawnCluster() {
    const margin = 100;
    const x = margin + Math.random() * (canvas.width - margin * 2);
    const y = margin + Math.random() * (canvas.height - margin * 2);
    clusters.push(new Cluster(x, y));
}

// Initial clusters
for (let i = 0; i < 4; i++) {
    setTimeout(() => spawnCluster(), i * 600);
}

// Initial comets
for (let i = 0; i < 2; i++) {
    setTimeout(() => comets.push(new Comet()), i * 1500 + 500);
}

function animatePixels() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update and draw comets
    comets.forEach(c => {
        c.update();
        c.draw();
    });

    // Remove dead comets and spawn new ones
    for (let i = comets.length - 1; i >= 0; i--) {
        if (!comets[i].alive) {
            comets.splice(i, 1);
        }
    }

    // Spawn new comets occasionally
    if (comets.length < maxComets && Math.random() < 0.006) {
        comets.push(new Comet());
    }

    // Update and draw clusters
    clusters.forEach(c => {
        c.update();
        c.draw();
    });

    // Remove dead clusters
    for (let i = clusters.length - 1; i >= 0; i--) {
        if (clusters[i].isDead()) {
            clusters.splice(i, 1);
        }
    }

    // Spawn new clusters occasionally
    if (clusters.length < maxClusters && Math.random() < 0.012) {
        spawnCluster();
    }

    requestAnimationFrame(animatePixels);
}

animatePixels();

// === Audio Player ===
const audioPlayer = document.getElementById('audio-player');
const trackCards = document.querySelectorAll('.track-card');
const trackGrid = document.querySelector('.track-grid');

// Calculate grid columns to form a square-ish layout
const numTracks = trackCards.length;
const cols = Math.ceil(Math.sqrt(numTracks));
trackGrid.style.setProperty('--grid-cols', cols);

// Staggered fade-in
trackCards.forEach((card, i) => {
    card.style.animationDelay = `${i * 0.12}s`;
});

let currentTrack = null;
let isPlaying = false;

trackCards.forEach(card => {
    const playBtn = card.querySelector('.play-btn');

    playBtn.addEventListener('click', () => {
        const src = card.dataset.src;

        if (currentTrack === card) {
            // Same track - toggle play/pause
            if (isPlaying) {
                audioPlayer.pause();
                card.classList.remove('playing');
                isPlaying = false;
            } else {
                audioPlayer.play();
                card.classList.add('playing');
                isPlaying = true;
            }
        } else {
            // Different track - stop current and play new
            if (currentTrack) {
                currentTrack.classList.remove('playing');
            }

            audioPlayer.src = src;
            audioPlayer.play();
            card.classList.add('playing');
            currentTrack = card;
            isPlaying = true;
        }
    });
});

// Reset UI when track ends
audioPlayer.addEventListener('ended', () => {
    if (currentTrack) {
        currentTrack.classList.remove('playing');
        currentTrack = null;
        isPlaying = false;
    }
});
