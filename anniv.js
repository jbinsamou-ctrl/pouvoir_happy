const openBtn = document.getElementById('openGiftBtn');
const mainCard = document.getElementById('mainCard');
const dreamShow = document.getElementById('dreamShow');
const canvas = document.getElementById('effectsCanvas');
const ctx = canvas.getContext('2d');

// CRITICAL FIX: Ensure bgMusic is defined. Change 'yourAudioElementId' to your real audio ID.
const bgMusic = document.getElementById('bgMusic') || null; 

let particles = [];
let fireworks = [];
let animationFrameId = null;
let isRunning = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);

// 🎆 FIREWORK CLASS
class Firework {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height;
        this.targetY = Math.random() * (canvas.height * 0.45) + canvas.height * 0.1;
        this.speed = Math.random() * 5 + 6;
        this.color = `hsl(${Math.random() * 360}, 100%, 65%)`;
        this.exploded = false;
    }

    update() {
        if (!this.exploded) {
            this.y -= this.speed;
            if (this.y <= this.targetY) {
                this.exploded = true;
                this.explode();
            }
        }
    }

    draw() {
        if (!this.exploded) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    explode() {
        for (let i = 0; i < 50; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 1;
            particles.push(new Particle(this.x, this.y, this.color, angle, speed, 'firework'));
        }
    }
}

// ✨ PARTICLE CLASS
class Particle {
    constructor(x, y, color, angle, speed, type) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.type = type;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.gravity = type === 'firework' ? 0.07 : 0.02;
        this.decay = type === 'firework' ? 0.015 : 0.006;
        this.size = type === 'firework' ? 2 : Math.random() * 2 + 1.5;
    }

    update() {
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }
}

// ✨ GLITTER SPAWN
function spawnGlitter() {
    if (Math.random() < 0.35) {
        const x = Math.random() * canvas.width;
        const y = -10;
        const angle = Math.PI / 2;
        const speed = Math.random() * 1 + 0.5;
        const colors = ['#ffd700', '#ffeaa7', '#ffda79', '#ffffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push(new Particle(x, y, color, angle, speed, 'glitter'));
    }
}

// 🎬 ANIMATION LOOP
function loop() {
    if (!isRunning) return;

    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    spawnGlitter();

    if (Math.random() < 0.04 && fireworks.length < 5) {
        fireworks.push(new Firework());
    }

    // FIX: Reverse loops safely handle element removal without skipping indexes
    for (let i = fireworks.length - 1; i >= 0; i--) {
        fireworks[i].update();
        fireworks[i].draw();
        if (fireworks[i].exploded) {
            fireworks.splice(i, 1);
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].alpha <= 0) {
            particles.splice(i, 1);
        }
    }

    animationFrameId = requestAnimationFrame(loop);
}

// 🎁 LAUNCH SHOW
openBtn.addEventListener('click', () => {
    mainCard.style.display = 'none';
    dreamShow.style.display = 'block'; // Match display logic cleanly
    dreamShow.classList.add('active');
    
    resizeCanvas();

    if (bgMusic) {
        bgMusic.play().catch(error => {
            console.log("Autoplay blocked by browser:", error);
        });
    }

    isRunning = true;
    fireworks.push(new Firework());
    loop();
});

// 🔙 STOP SHOW
function stopDreamShow() {
    isRunning = false;
    cancelAnimationFrame(animationFrameId);
    
    // Clear canvas data
    particles = [];
    fireworks = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Audio cleanup
    if (bgMusic) {
        bgMusic.pause();
        bgMusic.currentTime = 0;
    }

    // View cleanup (deduplicated)
    dreamShow.classList.remove('active');
    dreamShow.style.display = 'none';
    mainCard.style.display = 'block';
}
