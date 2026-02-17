// Game Variables
let canvas, ctx;
let gridSize = 20;
let snake = [];
let food = {};
let direction = { x: 0, y: 0 };
let nextDirection = { x: 0, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameSpeed = 150; // Normal speed
let gameRunning = false;
let gameLoop;
let snakeLength = 3;

// DOM Elements
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const lengthElement = document.getElementById('length');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const touchButtons = document.querySelectorAll('.touch-btn');

// Initialize Game
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Set high score
    highScoreElement.textContent = highScore;
    
    // Initialize snake
    resetSnake();
    
    // Generate first food
    generateFood();
    
    // Draw initial state
    drawGame();
    
    // Setup event listeners
    setupEventListeners();
}

// Reset Snake
function resetSnake() {
    snake = [];
    snakeLength = 3;
    score = 0;
    direction = { x: 0, y: 0 };
    nextDirection = { x: 0, y: 0 };
    
    // Create initial snake in the middle
    for (let i = 0; i < snakeLength; i++) {
        snake.push({ x: 10 - i, y: 10 });
    }
    
    // Update display
    scoreElement.textContent = '0';
    lengthElement.textContent = snakeLength.toString();
}

// Generate Food at random position
function generateFood() {
    let foodOnSnake;
    
    do {
        foodOnSnake = false;
        food = {
            x: Math.floor(Math.random() * (canvas.width / gridSize)),
            y: Math.floor(Math.random() * (canvas.height / gridSize))
        };
        
        // Check if food is on snake
        for (let segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
}

// Setup Event Listeners
function setupEventListeners() {
    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);
    
    // Control buttons
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    restartBtn.addEventListener('click', restartGame);
    
    // Mobile touch controls
    touchButtons.forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const direction = btn.dataset.direction;
            handleTouchDirection(direction);
        });
        
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const direction = btn.dataset.direction;
            handleTouchDirection(direction);
        });
    });
}

// Handle Keyboard Input
function handleKeyPress(e) {
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction.y === 0) nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction.y === 0) nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction.x === 0) nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction.x === 0) nextDirection = { x: 1, y: 0 };
            break;
        case ' ':
            if (gameRunning) togglePause();
            else startGame();
            break;
        case 'r':
        case 'R':
            restartGame();
            break;
    }
}

// Handle Touch Direction
function handleTouchDirection(dir) {
    switch (dir) {
        case 'up':
            if (direction.y === 0) nextDirection = { x: 0, y: -1 };
            break;
        case 'down':
            if (direction.y === 0) nextDirection = { x: 0, y: 1 };
            break;
        case 'left':
            if (direction.x === 0) nextDirection = { x: -1, y: 0 };
            break;
        case 'right':
            if (direction.x === 0) nextDirection = { x: 1, y: 0 };
            break;
    }
}

// Start Game
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        startBtn.innerHTML = '<i class="fas fa-play"></i> Playing...';
        
        // Start the game loop
        gameLoop = setInterval(gameUpdate, gameSpeed);
    }
}

// Toggle Pause
function togglePause() {
    if (!gameRunning) return;
    
    if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
        pauseBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
    } else {
        gameLoop = setInterval(gameUpdate, gameSpeed);
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    }
}

// Restart Game
function restartGame() {
    clearInterval(gameLoop);
    gameRunning = false;
    gameLoop = null;
    
    // Reset UI
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    startBtn.innerHTML = '<i class="fas fa-play"></i> Start Game';
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    
    // Reset game state
    resetSnake();
    generateFood();
    drawGame();
}

// Main Game Update
function gameUpdate() {
    // Update direction
    direction = { ...nextDirection };
    
    // Calculate new head position
    const head = { ...snake[0] };
    head.x += direction.x;
    head.y += direction.y;
    
    // Check wall collision
    if (head.x < 0 || head.x >= canvas.width / gridSize || 
        head.y < 0 || head.y >= canvas.height / gridSize) {
        gameOver();
        return;
    }
    
    // Check self collision
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        // Increase score and length
        score += 10;
        snakeLength++;
        
        // Update display
        scoreElement.textContent = score;
        lengthElement.textContent = snakeLength;
        
        // Generate new food
        generateFood();
        
        // Increase speed slightly every 50 points
        if (score % 50 === 0 && gameSpeed > 80) {
            gameSpeed -= 10;
            clearInterval(gameLoop);
            gameLoop = setInterval(gameUpdate, gameSpeed);
        }
        
        // Update high score
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
    } else {
        // Remove tail if no food eaten
        if (snake.length > snakeLength) {
            snake.pop();
        }
    }
    
    // Draw updated game state
    drawGame();
}

// Draw Game
function drawGame() {
    // Clear canvas with dark background
    ctx.fillStyle = '#0a192f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid (subtle)
    drawGrid();
    
    // Draw snake
    drawSnake();
    
    // Draw food
    drawFood();
}

// Draw Grid
function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// Draw Snake
function drawSnake() {
    // Draw each segment
    snake.forEach((segment, index) => {
        // Head is green, body is lighter green
        if (index === 0) {
            // Head
            ctx.fillStyle = '#4CAF50';
            ctx.fillRect(
                segment.x * gridSize,
                segment.y * gridSize,
                gridSize - 2,
                gridSize - 2
            );
            
            // Draw eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(
                segment.x * gridSize + 5,
                segment.y * gridSize + 5,
                4,
                4
            );
            ctx.fillRect(
                segment.x * gridSize + gridSize - 9,
                segment.y * gridSize + 5,
                4,
                4
            );
        } else {
            // Body segments with gradient
            const alpha = 0.8 - (index / snake.length) * 0.5;
            ctx.fillStyle = `rgba(76, 175, 80, ${alpha})`;
            ctx.fillRect(
                segment.x * gridSize,
                segment.y * gridSize,
                gridSize - 2,
                gridSize - 2
            );
        }
    });
}

// Draw Food
function drawFood() {
    // Draw apple
    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize/2,
        food.y * gridSize + gridSize/2,
        gridSize/2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // Draw stem
    ctx.fillStyle = '#2d3436';
    ctx.fillRect(
        food.x * gridSize + gridSize/2 - 1,
        food.y * gridSize - 2,
        2,
        5
    );
    
    // Draw leaf
    ctx.fillStyle = '#2ecc71';
    ctx.beginPath();
    ctx.ellipse(
        food.x * gridSize + gridSize/2 + 3,
        food.y * gridSize + 2,
        3,
        5,
        Math.PI/4,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// Game Over
function gameOver() {
    clearInterval(gameLoop);
    gameRunning = false;
    gameLoop = null;
    
    // Update buttons
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    startBtn.innerHTML = '<i class="fas fa-play"></i> Start Game';
    
    // Show game over message
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff4757';
    ctx.font = 'bold 40px Poppins';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2 - 30);
    
    ctx.fillStyle = 'white';
    ctx.font = '20px Poppins';
    ctx.fillText(`Score: ${score}`, canvas.width/2, canvas.height/2 + 20);
    
    ctx.font = '16px Poppins';
    ctx.fillText('Click Start to play again', canvas.width/2, canvas.height/2 + 50);
}

// Initialize game when page loads
window.addEventListener('load', initGame);

// Prevent default touch behavior
document.addEventListener('touchstart', function(e) {
    if (e.target.classList.contains('touch-btn')) {
        e.preventDefault();
    }
}, { passive: false });