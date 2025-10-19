// Oyun Değişkenleri
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const startMessageElement = document.getElementById('startMessage');

// Oyun Ayarları
const gridSize = 20;

// Canvas boyutlarını ayarla
function setupCanvas() {
    const container = canvas.parentElement;
    const maxSize = Math.min(container.clientWidth - 40, 400);
    canvas.width = maxSize;
    canvas.height = maxSize;
    
    // Grid sayısını güncelle
    window.tileCount = canvas.width / gridSize;
}

// Canvas boyutlarını başlangıçta ayarla
setupCanvas();

let snake = [
    {x: Math.floor(window.tileCount / 2), y: Math.floor(window.tileCount / 2)}
];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameInterval;
let lastMoveTime = 0;

// Yüksek skoru göster
highScoreElement.textContent = highScore;

// Yemek oluştur
function createFood() {
    food = {
        x: Math.floor(Math.random() * window.tileCount),
        y: Math.floor(Math.random() * window.tileCount)
    };
    
    // Yemek yılanın üzerine gelirse yeniden oluştur
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            createFood();
            return;
        }
    }
}

// Canvas'ı temizle
function clearCanvas() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Yılanı çiz
function drawSnake() {
    // Önce vücut parçaları arasında bağlantı çizgileri çiz
    if (snake.length > 1) {
        ctx.strokeStyle = '#4CAF50';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        
        for (let i = 0; i < snake.length - 1; i++) {
            const current = snake[i];
            const next = snake[i + 1];
            const currentX = current.x * gridSize + gridSize / 2;
            const currentY = current.y * gridSize + gridSize / 2;
            const nextX = next.x * gridSize + gridSize / 2;
            const nextY = next.y * gridSize + gridSize / 2;
            
            if (i === 0) {
                ctx.moveTo(currentX, currentY);
            }
            ctx.lineTo(nextX, nextY);
        }
        ctx.stroke();
        
        // İç çizgi için daha ince çizgi
        ctx.strokeStyle = '#66BB6A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        for (let i = 0; i < snake.length - 1; i++) {
            const current = snake[i];
            const next = snake[i + 1];
            const currentX = current.x * gridSize + gridSize / 2;
            const currentY = current.y * gridSize + gridSize / 2;
            const nextX = next.x * gridSize + gridSize / 2;
            const nextY = next.y * gridSize + gridSize / 2;
            
            if (i === 0) {
                ctx.moveTo(currentX, currentY);
            }
            ctx.lineTo(nextX, nextY);
        }
        ctx.stroke();
    }
    
    // Sonra vücut parçalarını çiz
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        const centerX = segment.x * gridSize + gridSize / 2;
        const centerY = segment.y * gridSize + gridSize / 2;
        const radius = gridSize / 2 - 1;
        
        // Yılanın başını farklı şekilde çiz
        if (i === 0) {
            // Baş - daha büyük ve farklı renk
            ctx.fillStyle = '#2E7D32';
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius + 2, 0, 2 * Math.PI);
            ctx.fill();
            
            // Başın içi
            ctx.fillStyle = '#4CAF50';
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius - 1, 0, 2 * Math.PI);
            ctx.fill();
            
            // Gözler - yönüne göre
            ctx.fillStyle = '#000';
            let eye1X, eye1Y, eye2X, eye2Y;
            
            if (dx === 1) { // Sağa gidiyor
                eye1X = centerX + 2; eye1Y = centerY - 3;
                eye2X = centerX + 2; eye2Y = centerY + 3;
            } else if (dx === -1) { // Sola gidiyor
                eye1X = centerX - 2; eye1Y = centerY - 3;
                eye2X = centerX - 2; eye2Y = centerY + 3;
            } else if (dy === -1) { // Yukarı gidiyor
                eye1X = centerX - 3; eye1Y = centerY - 2;
                eye2X = centerX + 3; eye2Y = centerY - 2;
            } else if (dy === 1) { // Aşağı gidiyor
                eye1X = centerX - 3; eye1Y = centerY + 2;
                eye2X = centerX + 3; eye2Y = centerY + 2;
            } else { // Başlangıç pozisyonu
                eye1X = centerX - 3; eye1Y = centerY - 3;
                eye2X = centerX + 3; eye2Y = centerY - 3;
            }
            
            ctx.beginPath();
            ctx.arc(eye1X, eye1Y, 2, 0, 2 * Math.PI);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(eye2X, eye2Y, 2, 0, 2 * Math.PI);
            ctx.fill();
        } else if (i === snake.length - 1) {
            // Kuyruk - en küçük
            ctx.fillStyle = '#2E7D32';
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius - 4, 0, 2 * Math.PI);
            ctx.fill();
            
            // Kuyruk parlaklığı
            ctx.fillStyle = '#4CAF50';
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius - 6, 0, 2 * Math.PI);
            ctx.fill();
        } else {
            // Vücut - daha küçük boyut
            ctx.fillStyle = '#4CAF50';
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius - 2, 0, 2 * Math.PI);
            ctx.fill();
            
            // Vücut parlaklığı
            ctx.fillStyle = '#66BB6A';
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius - 4, 0, 2 * Math.PI);
            ctx.fill();
        }
    }
}

// Yemeği çiz
function drawFood() {
    const centerX = food.x * gridSize + gridSize / 2;
    const centerY = food.y * gridSize + gridSize / 2;
    const radius = gridSize / 2 - 1;
    
    // Yemeğin dış halkası
    ctx.fillStyle = '#FF5722';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
    
    // Yemeğin içi - parıltı efekti
    ctx.fillStyle = '#FFC107';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 3, 0, 2 * Math.PI);
    ctx.fill();
    
    // Yemeğin merkezi
    ctx.fillStyle = '#FF9800';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 6, 0, 2 * Math.PI);
    ctx.fill();
    
    // Yemeğe ışık efekti
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(centerX - 2, centerY - 2, 3, 0, 2 * Math.PI);
    ctx.fill();
}

// Oyunu güncelle
function updateGame() {
    if (!gameRunning) return;
    
    // Eğer henüz hareket yönü belirlenmemişse oyunu güncelleme
    if (dx === 0 && dy === 0) return;
    
    // Yılanın başını hareket ettir
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    
    // Duvarlara çarpma kontrolü
    if (head.x < 0 || head.x >= window.tileCount || head.y < 0 || head.y >= window.tileCount) {
        gameOver();
        return;
    }
    
    // Kendine çarpma kontrolü (sadece vücut parçalarını kontrol et, başı hariç)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Yemek yendi mi kontrol et
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        createFood();
        
        // Oyun hızını artır (skor arttıkça daha hızlı)
        if (gameInterval) {
            clearInterval(gameInterval);
            const newSpeed = Math.max(120, 180 - Math.floor(score / 50) * 10);
            gameInterval = setInterval(gameLoop, newSpeed);
        }
        
        // Skor animasyonu
        scoreElement.style.animation = 'none';
        setTimeout(() => {
            scoreElement.style.animation = 'pulse 0.5s ease-in-out';
        }, 10);
    } else {
        snake.pop();
    }
}

// Oyunu çiz
function drawGame() {
    clearCanvas();
    drawSnake();
    drawFood();
}

// Oyun döngüsü
function gameLoop() {
    updateGame();
    drawGame();
}

// Oyunu başlat
function startGame() {
    if (gameRunning) return;
    
    // Önceki interval'ı temizle
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    
    gameRunning = true;
    gameOverElement.style.display = 'none';
    startMessageElement.style.display = 'block';
    score = 0;
    scoreElement.textContent = score;
    snake = [{x: Math.floor(window.tileCount / 2), y: Math.floor(window.tileCount / 2)}];
    dx = 0;
    dy = 0;
    firstMove = true;
    createFood();
    
    // Oyun döngüsünü başlat (daha yavaş ve smooth)
    gameInterval = setInterval(gameLoop, 180);
}

// Oyunu bitir
function gameOver() {
    gameRunning = false;
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    
    // Yüksek skor kontrolü
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }
    
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'block';
}

// Klavye Kontrolleri
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    const key = e.key.toLowerCase();
    const currentTime = Date.now();
    
    // Çok hızlı tuş basmalarını engelle
    if (currentTime - lastMoveTime < 100) return;
    
    // Yön tuşları
    if (key === 'arrowup' || key === 'w') {
        if (dy !== 1) {
            dx = 0;
            dy = -1;
            firstMove = false;
            startMessageElement.style.display = 'none';
            lastMoveTime = currentTime;
        }
    } else if (key === 'arrowdown' || key === 's') {
        if (dy !== -1) {
            dx = 0;
            dy = 1;
            firstMove = false;
            startMessageElement.style.display = 'none';
            lastMoveTime = currentTime;
        }
    } else if (key === 'arrowleft' || key === 'a') {
        if (dx !== 1) {
            dx = -1;
            dy = 0;
            firstMove = false;
            startMessageElement.style.display = 'none';
            lastMoveTime = currentTime;
        }
    } else if (key === 'arrowright' || key === 'd') {
        if (dx !== -1) {
            dx = 1;
            dy = 0;
            firstMove = false;
            startMessageElement.style.display = 'none';
            lastMoveTime = currentTime;
        }
    }
    
    // Space tuşu ile oyunu başlat/durdur
    if (key === ' ') {
        e.preventDefault();
        if (!gameRunning) {
            startGame();
        }
    }
});

// Dokunmatik Kontroller
const upBtn = document.getElementById('upBtn');
const downBtn = document.getElementById('downBtn');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');

upBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameRunning && dy !== 1) {
        dx = 0;
        dy = -1;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

downBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameRunning && dy !== -1) {
        dx = 0;
        dy = 1;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

leftBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameRunning && dx !== 1) {
        dx = -1;
        dy = 0;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

rightBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameRunning && dx !== -1) {
        dx = 1;
        dy = 0;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

// Mouse kontrolleri (dokunmatik butonlar için)
upBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (gameRunning && dy !== 1) {
        dx = 0;
        dy = -1;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

downBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (gameRunning && dy !== -1) {
        dx = 0;
        dy = 1;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

leftBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (gameRunning && dx !== 1) {
        dx = -1;
        dy = 0;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

rightBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (gameRunning && dx !== -1) {
        dx = 1;
        dy = 0;
        firstMove = false;
        startMessageElement.style.display = 'none';
    }
});

// Yeniden başlat butonu
restartBtn.addEventListener('click', startGame);

// Canvas'a tıklayınca oyunu başlat
canvas.addEventListener('click', () => {
    if (!gameRunning) {
        startGame();
    }
});

// Swipe kontrolleri (mobil için)
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!gameRunning) {
        startGame();
        return;
    }
    
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!gameRunning) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    const minSwipeDistance = 30;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Yatay swipe
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0 && dx !== -1) {
                // Sağa swipe
                dx = 1;
                dy = 0;
                firstMove = false;
                startMessageElement.style.display = 'none';
            } else if (deltaX < 0 && dx !== 1) {
                // Sola swipe
                dx = -1;
                dy = 0;
                firstMove = false;
                startMessageElement.style.display = 'none';
            }
        }
    } else {
        // Dikey swipe
        if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0 && dy !== -1) {
                // Aşağı swipe
                dx = 0;
                dy = 1;
                firstMove = false;
                startMessageElement.style.display = 'none';
            } else if (deltaY < 0 && dy !== 1) {
                // Yukarı swipe
                dx = 0;
                dy = -1;
                firstMove = false;
                startMessageElement.style.display = 'none';
            }
        }
    }
});

// Oyunu başlat
createFood();
drawGame();

// Sayfa yüklendiğinde oyunu hazırla
window.addEventListener('load', () => {
    setupCanvas();
    createFood();
    drawGame();
});

// Pencere boyutu değiştiğinde canvas'ı yeniden boyutlandır
window.addEventListener('resize', () => {
    setupCanvas();
    if (gameRunning) {
        drawGame();
    }
});

// Oyunu otomatik başlat (2 saniye sonra)
setTimeout(() => {
    if (!gameRunning) {
        startGame();
    }
}, 2000);

// İlk hareket için yön belirleme
let firstMove = true;

