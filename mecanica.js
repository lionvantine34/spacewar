const nave = document.getElementById("nave");
const world = document.getElementById("world");
const powerBar = document.getElementById("powerBar");
const velocidade = 5;
let worldX = 0;
let worldY = 0;
let teclas = {};
let rotation = 0;

// SISTEMA DE ENERGIA
let power = 100;
const BOMB_COST = 30;
const LASER_COST = 50;
const REGEN_RATE = 0.2;
let lastRegen = 0;

// SISTEMA DE INIMIGOS E PROJÉTEIS
let enemies = [];
let enemySpawnTimer = 0;
const MAX_ENEMIES = 4;
const ENEMY_SPEED = 2.5; 
const ENEMY_SHOOT_INTERVAL = 10000; // 10 segundos
let projectiles = [];
let burstInterval;
let currentMouseAngle = 0;
let lives = 3; // Vidas jogador
let gameRunning = true;
const heartsElement = document.getElementById('hearts');
const gameOverElement = document.getElementById('gameOver');

function updatePowerBar() {
    powerBar.style.width = Math.max(0, Math.min(100, power)) + '%';
    if (power < 20) powerBar.style.background = 'linear-gradient(90deg, #ff0000, #ff6600)';
    else if (power < 50) powerBar.style.background = 'linear-gradient(90deg, #ffff00, #ffaa00)';
    else powerBar.style.background = 'linear-gradient(90deg, #00ff00, #ffff00)';
}

function getPlayerCenter() {
    const rect = nave.getBoundingClientRect();
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
    };
}

function spawnProjectile(type, angleRad, startX = null, startY = null) {
    const proj = document.createElement('div');
    proj.className = type;
    
    let posX, posY;

    if (type === 'enemyBullet') {
        // Balas do inimigo nascem e vivem dentro do 'world'
        posX = startX;
        posY = startY;
        world.appendChild(proj);
    } else {
        // Balas do jogador nascem na posição da tela (UI)
        const playerPos = getPlayerCenter();
        posX = startX === null ? playerPos.x : startX;
        posY = startY === null ? playerPos.y : startY;
        document.body.appendChild(proj);
    }
    
    proj.style.left = posX + 'px';
    proj.style.top = posY + 'px';

    let speed;
    if (type === 'bullet') speed = 12;
    else if (type === 'laser') speed = 18;
    else if (type === 'bomb') speed = 8;
    else if (type === 'enemyBullet') speed = 4; // Lenta para desviar
    else speed = 10;

    proj.vx = Math.cos(angleRad) * speed;
    proj.vy = Math.sin(angleRad) * speed;
    
    projectiles.push(proj);
}

// CONTROLES DE MOUSE
document.addEventListener('mousedown', (e) => {
    const rect = nave.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    currentMouseAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    
    if (e.button === 0) { 
        spawnProjectile('bullet', currentMouseAngle);
        if (burstInterval) clearInterval(burstInterval);
        burstInterval = setInterval(() => {
            if (power >= LASER_COST) {
                power -= LASER_COST;
                spawnProjectile('laser', currentMouseAngle);
            }
            updatePowerBar();
        }, 150);
    } else if (e.button === 2 && power >= BOMB_COST) {
        power -= BOMB_COST;
        spawnProjectile('bomb', currentMouseAngle);
        updatePowerBar();
    }
});

document.addEventListener('mouseup', (e) => {
    if (e.button === 0 && burstInterval) {
        clearInterval(burstInterval);
        burstInterval = null;
    }
});

document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener("keydown", (e) => teclas[e.key.toLowerCase()] = true);
document.addEventListener("keyup", (e) => teclas[e.key.toLowerCase()] = false);

function updateHearts() {
    heartsElement.textContent = '❤️'.repeat(lives);
    if (lives <= 0) {
        gameOverElement.style.display = 'flex';
        gameRunning = false;
    }
}

function spawnExplosion(x, y) {
    const explosion = document.createElement('div');
    explosion.className = 'explosion';
    explosion.style.left = x + 'px';
    explosion.style.top = y + 'px';
    world.appendChild(explosion);
    setTimeout(() => explosion.remove(), 600);
}

function spawnEnemy() {
    const enemy = document.createElement('div');
    enemy.className = 'enemy';
    const img = document.createElement('img');
    img.src = 'imagens/Nave alienígena com lasers flamejantes.png';
    enemy.appendChild(img);
    
    // Calcula posição no mapa relativa ao jogador para não nascer em cima
    const playerWorldX = (window.innerWidth / 2) - worldX;
    const playerWorldY = (window.innerHeight / 2) - worldY;

    enemy.style.left = (playerWorldX + (Math.random() > 0.5 ? 400 : -400)) + 'px';
    enemy.style.top = (playerWorldY + (Math.random() > 0.5 ? 400 : -400)) + 'px';
    enemy.hp = 3;
    enemy.lastShot = Date.now();
    
    world.appendChild(enemy);
    enemies.push(enemy);
}

function atualizarMovimento() {
    enemySpawnTimer += 16;
    if (enemySpawnTimer > 3000 && enemies.length < MAX_ENEMIES) {
        spawnEnemy();
        enemySpawnTimer = 0;
    }

    if (Date.now() - lastRegen > 50) {
        if (power < 100) power = Math.min(100, power + REGEN_RATE);
        lastRegen = Date.now();
        updatePowerBar();
    }

    let dx = 0, dy = 0;
    if (teclas["w"]) dy -= velocidade;
    if (teclas["s"]) dy += velocidade;
    if (teclas["a"]) dx -= velocidade;
    if (teclas["d"]) dx += velocidade;

    worldX -= dx;
    worldY -= dy;
    worldX = Math.max(-1500, Math.min(worldX, 1500));
    worldY = Math.max(-1500, Math.min(worldY, 1500));
    world.style.transform = `translate(${worldX}px, ${worldY}px)`;

    const layers = world.querySelectorAll('.layer');
    layers[0].style.transform = `translate(${worldX * 0.3}px, ${worldY * 0.3}px)`;
    layers[1].style.transform = `translate(${worldX * 0.6}px, ${worldY * 0.6}px)`;
    layers[2].style.transform = `translate(${worldX}px, ${worldY}px)`;

    nave.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;

    // Loop de Inimigos corrigido para coordenadas de mapa
    enemies = enemies.filter(enemy => {
        const ex = parseFloat(enemy.style.left);
        const ey = parseFloat(enemy.style.top);
        const playerRelX = (window.innerWidth / 2) - worldX;
        const playerRelY = (window.innerHeight / 2) - worldY;

        const angle = Math.atan2(playerRelY - ey, playerRelX - ex);
        
        enemy.style.left = (ex + Math.cos(angle) * ENEMY_SPEED) + 'px';
        enemy.style.top = (ey + Math.sin(angle) * ENEMY_SPEED) + 'px';
        enemy.style.transform = `translate(-50%, -50%) rotate(${angle * (180/Math.PI) - 90}deg)`;

        const agora = Date.now();
        if (agora - enemy.lastShot > ENEMY_SHOOT_INTERVAL) {
            spawnProjectile('enemyBullet', angle, ex, ey);
            enemy.lastShot = agora;
        }
        return true;
    });

    // COLLISION PLAYER PROJ vs ENEMIES
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        if (proj.classList.contains('bullet') || proj.classList.contains('laser') || proj.classList.contains('bomb')) {
            const projRect = proj.getBoundingClientRect();
            for (let j = enemies.length - 1; j >= 0; j--) {
                const enemy = enemies[j];
                const enemyRect = enemy.getBoundingClientRect();
                if (projRect.left < enemyRect.right && projRect.right > enemyRect.left &&
                    projRect.top < enemyRect.bottom && projRect.bottom > enemyRect.top) {
                    // HIT!
                    enemy.hp -= proj.damage || 1;
                    proj.remove();
                    projectiles.splice(i, 1);
                    if (enemy.hp <= 0) {
                        spawnExplosion(parseFloat(enemy.style.left), parseFloat(enemy.style.top));
                        enemy.remove();
                        enemies.splice(j, 1);
                    }
                    break;
                }
            }
        }
    }

    // COLLISION ENEMY BULLET vs PLAYER
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        if (proj.classList.contains('enemyBullet') && gameRunning) {
            const projRect = proj.getBoundingClientRect();
            const naveRect = nave.getBoundingClientRect();
            if (projRect.left < naveRect.right && projRect.right > naveRect.left &&
                projRect.top < naveRect.bottom && projRect.bottom > naveRect.top) {
                lives -= proj.damage || 1;
                proj.remove();
                projectiles.splice(i, 1);
                updateHearts();
            }
        }
    }

    if (gameRunning) {
        projectiles = projectiles.filter(proj => {
            let px = parseFloat(proj.style.left) || 0;
            let py = parseFloat(proj.style.top) || 0;
            px += proj.vx;
            py += proj.vy;
            
            proj.style.left = px + 'px';
            proj.style.top = py + 'px';

            if (px < -2000 || px > 2000 || py < -2000 || py > 2000) {
                proj.remove();
                return false;
            }
            return true;
        });
    }

    requestAnimationFrame(atualizarMovimento);
}

document.addEventListener("mousemove", (e) => {
    const rect = nave.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    rotation = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI) - 90;
});

atualizarMovimento();