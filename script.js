const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = canvas.parentElement.offsetWidth;
canvas.height = canvas.parentElement.offsetHeight;

window.addEventListener('resize', () => {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
});

const PLAYER_WIDTH = 30;
const PLAYER_HEIGHT = 30;
const GRAVITY = 0.6;
const JUMP_STRENGTH = -12;
const GROUND_Y = canvas.height - 100;

let gameState = {
    playing: false,
    player: {
        x: 100,
        y: GROUND_Y,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT,
        velocityY: 0,
        isJumping: false,
        rotation: 0
    },
    obstacles: [],
    spikes: [],
    platforms: [],
    gameSpeed: 6,
    score: 0,
    attempts: 0,
    currentLevel: 1,
    levelProgress: 0,
    levelLength: 5000
};

const levels = [
    { speed: 6, pattern: 'easy', length: 3000 },
    { speed: 7.5, pattern: 'medium', length: 4000 },
    { speed: 9, pattern: 'hard', length: 5000 },
    { speed: 10, pattern: 'extreme', length: 6000 }
];

function generateLevel(pattern) {
    gameState.obstacles = [];
    gameState.spikes = [];
    gameState.platforms = [];

    let x = canvas.width + 200;
    const spacing = 150;

    if (pattern === 'easy') {
        while (x < canvas.width + gameState.levelLength) {
            gameState.obstacles.push({
                x: x,
                y: GROUND_Y - 50,
                width: 40,
                height: 50
            });
            x += spacing + 200;
        }
    } else if (pattern === 'medium') {
        while (x < canvas.width + gameState.levelLength) {
            if (Math.random() > 0.5) {
                gameState.obstacles.push({
                    x: x,
                    y: GROUND_Y - 50,
                    width: 40,
                    height: 50
                });
            } else {
                gameState.spikes.push({
                    x: x,
                    y: GROUND_Y - 30,
                    width: 30,
                    height: 30
                });
            }
            x += spacing + 100;
        }
    } else if (pattern === 'hard') {
        while (x < canvas.width + gameState.levelLength) {
            gameState.obstacles.push({
                x: x,
                y: GROUND_Y - 50,
                width: 40,
                height: 50
            });
            gameState.spikes.push({
                x: x + 70,
                y: GROUND_Y - 30,
                width: 30,
                height: 30
            });
            x += spacing + 50;
        }
    } else if (pattern === 'extreme') {
        while (x < canvas.width + gameState.levelLength) {
            gameState.obstacles.push({
                x: x,
                y: GROUND_Y - 50,
                width: 40,
                height: 50
            });
            gameState.spikes.push({
                x: x + 70,
                y: GROUND_Y - 30,
                width: 30,
                height: 30
            });
            gameState.platforms.push({
                x: x + 140,
                y: GROUND_Y - 100,
                width: 60,
                height: 15
            });
            x += spacing + 30;
        }
    }
}

function updatePlayer() {
    const player = gameState.player;

    // Apply gravity
    player.velocityY += GRAVITY;

    // Update position
    player.y += player.velocityY;

    // Ground collision
    if (player.y + player.height >= GROUND_Y) {
        player.y = GROUND_Y - player.height;
        player.velocityY = 0;
        player.isJumping = false;
    }

    // Platform collision
    gameState.platforms.forEach(platform => {
        if (
            player.velocityY > 0 &&
            player.y + player.height <= platform.y + 10 &&
            player.y + player.height + player.velocityY >= platform.y &&
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width
        ) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.isJumping = false;
        }
    });

    // Rotation
    player.rotation += 0.08;
}

function updateObstacles() {
    gameState.obstacles.forEach((obstacle, index) => {
        obstacle.x -= gameState.gameSpeed;
    });
    gameState.spikes.forEach((spike, index) => {
        spike.x -= gameState.gameSpeed;
    });
    gameState.platforms.forEach((platform, index) => {
        platform.x -= gameState.gameSpeed;
    });
}

function checkCollisions() {
    const player = gameState.player;

    // Obstacle collision
    for (let obstacle of gameState.obstacles) {
        if (
            player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y
        ) {
            return true;
        }
    }

    // Spike collision
    for (let spike of gameState.spikes) {
        if (
            player.x < spike.x + spike.width &&
            player.x + player.width > spike.x &&
            player.y < spike.y + spike.height &&
            player.y + player.height > spike.y
        ) {
            return true;
        }
    }

    return false;
}

function updateProgress() {
    const furthestX = gameState.player.x + canvas.width;
    gameState.levelProgress = (furthestX / (canvas.width + gameState.levelLength)) * 100;
    document.getElementById('progress').textContent = Math.min(100, Math.floor(gameState.levelProgress)) + '%';
}

function drawPlayer() {
    const player = gameState.player;
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.rotate(player.rotation);

    // Draw square
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(-player.width / 2, -player.height / 2, player.width, player.height);

    // Draw border
    ctx.strokeStyle = '#0099cc';
    ctx.lineWidth = 2;
    ctx.strokeRect(-player.width / 2, -player.height / 2, player.width, player.height);

    ctx.restore();
}

function drawObstacles() {
    // Draw obstacles
    gameState.obstacles.forEach(obstacle => {
        ctx.fillStyle = '#ff6b6b';
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        ctx.strokeStyle = '#cc0000';
        ctx.lineWidth = 2;
        ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    });

    // Draw spikes
    gameState.spikes.forEach(spike => {
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.moveTo(spike.x + spike.width / 2, spike.y);
        ctx.lineTo(spike.x + spike.width, spike.y + spike.height);
        ctx.lineTo(spike.x, spike.y + spike.height);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ff8800';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Draw platforms
    gameState.platforms.forEach(platform => {
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        ctx.strokeStyle = '#00cc00';
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    });
}

function drawGround() {
    ctx.fillStyle = '#333';
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
}

function gameOver() {
    gameState.playing = false;
    gameState.attempts++;
    document.getElementById('attempts').textContent = gameState.attempts;
    document.getElementById('failAttempts').textContent = gameState.attempts;
    document.getElementById('gameOver').classList.add('show');
}

function levelComplete() {
    gameState.playing = false;
    document.getElementById('completeAttempts').textContent = gameState.attempts + 1;
    document.getElementById('levelComplete').classList.add('show');
}

function update() {
    if (!gameState.playing) return;

    // Update game
    updatePlayer();
    updateObstacles();
    updateProgress();

    // Check collisions
    if (checkCollisions()) {
        gameOver();
        return;
    }

    // Check level complete
    if (gameState.player.x > canvas.width + gameState.levelLength) {
        levelComplete();
        return;
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(15, 52, 96, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw game elements
    drawGround();
    drawObstacles();
    drawPlayer();
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function startGame() {
    document.getElementById('menu').classList.add('hidden');
    gameState.playing = true;
    gameState.player.x = 100;
    gameState.player.y = GROUND_Y - gameState.player.height;
    gameState.player.velocityY = 0;
    gameState.player.rotation = 0;
    gameState.attempts = 0;
    gameState.levelProgress = 0;
    gameState.currentLevel = 1;
    
    document.getElementById('attempts').textContent = gameState.attempts;
    
    const level = levels[0];
    gameState.gameSpeed = level.speed;
    gameState.levelLength = level.length;
    generateLevel(level.pattern);
}

function restartLevel() {
    document.getElementById('gameOver').classList.remove('show');
    gameState.playing = true;
    gameState.player.x = 100;
    gameState.player.y = GROUND_Y - gameState.player.height;
    gameState.player.velocityY = 0;
    gameState.player.rotation = 0;
    gameState.levelProgress = 0;
    
    const level = levels[gameState.currentLevel - 1];
    gameState.gameSpeed = level.speed;
    gameState.levelLength = level.length;
    generateLevel(level.pattern);
}

function nextLevel() {
    document.getElementById('levelComplete').classList.remove('show');
    gameState.currentLevel++;
    
    if (gameState.currentLevel > levels.length) {
        document.getElementById('menu').classList.remove('hidden');
        document.getElementById('menu').innerHTML = '<h1>GAME COMPLETE!</h1><p>You beat all levels!</p><button onclick="location.reload()">PLAY AGAIN</button>';
        return;
    }
    
    gameState.playing = true;
    gameState.player.x = 100;
    gameState.player.y = GROUND_Y - gameState.player.height;
    gameState.player.velocityY = 0;
    gameState.player.rotation = 0;
    gameState.attempts = 0;
    gameState.levelProgress = 0;
    
    document.getElementById('attempts').textContent = gameState.attempts;
    
    const level = levels[gameState.currentLevel - 1];
    gameState.gameSpeed = level.speed;
    gameState.levelLength = level.length;
    generateLevel(level.pattern);
}

// Input handling
document.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && !gameState.player.isJumping) {
        gameState.player.velocityY = JUMP_STRENGTH;
        gameState.player.isJumping = true;
    }
});

canvas.addEventListener('click', () => {
    if (!gameState.player.isJumping && gameState.playing) {
        gameState.player.velocityY = JUMP_STRENGTH;
        gameState.player.isJumping = true;
    }
});

// Start game loop
gameLoop();