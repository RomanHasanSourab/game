class TetrisGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.nextCanvas = document.getElementById("nextCanvas");
    this.nextCtx = this.nextCanvas.getContext("2d");

    this.BOARD_WIDTH = 10;
    this.BOARD_HEIGHT = 17;
    this.CELL_SIZE = 30;

    this.board = [];
    this.currentPiece = null;
    this.nextPiece = null;
    this.pieceX = 0;
    this.pieceY = 0;
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.gameRunning = false;
    this.gamePaused = false;
    this.dropTime = 0;
    this.dropInterval = 1000;

    this.pieces = [
      { shape: [[1, 1, 1, 1]], color: "#00f5ff" },
      {
        shape: [
          [1, 1],
          [1, 1],
        ],
        color: "#ffff00",
      },
      {
        shape: [
          [0, 1, 0],
          [1, 1, 1],
        ],
        color: "#a000ff",
      },
      {
        shape: [
          [0, 1, 1],
          [1, 1, 0],
        ],
        color: "#00ff00",
      },
      {
        shape: [
          [1, 1, 0],
          [0, 1, 1],
        ],
        color: "#ff0000",
      },
      {
        shape: [
          [1, 0, 0],
          [1, 1, 1],
        ],
        color: "#0000ff",
      },
      {
        shape: [
          [0, 0, 1],
          [1, 1, 1],
        ],
        color: "#ff8c00",
      },
    ];

    this.initGame();
    this.setupControls();
    this.gameLoop();
  }

  initGame() {
    this.board = Array(this.BOARD_HEIGHT)
      .fill()
      .map(() => Array(this.BOARD_WIDTH).fill(0));
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.gameRunning = true;
    this.gamePaused = false;
    this.dropTime = 0;
    this.dropInterval = 1000;

    this.spawnPiece();
    this.updateDisplay();

    document.getElementById("gameOverScreen").classList.add("hidden");
    document.getElementById("pauseScreen").classList.add("hidden");
  }

  setupControls() {
    document.addEventListener("keydown", (e) => {
      if (!this.gameRunning || this.gamePaused) {
        if (e.key === "p" || e.key === "P") {
          this.togglePause();
        }
        return;
      }

      switch (e.key.toLowerCase()) {
        case "a":
        case "arrowleft":
          if (this.movePiece(-1, 0)) {
            this.updateDisplay();
          }
          break;
        case "d":
        case "arrowright":
          if (this.movePiece(1, 0)) {
            this.updateDisplay();
          }
          break;
        case "s":
        case "arrowdown":
          if (this.movePiece(0, 1)) {
            this.score += 1;
            this.updateDisplay();
          }
          break;
        case "w":
        case "arrowup":
          this.rotatePiece();
          this.updateDisplay();
          break;
        case "p":
          this.togglePause();
          break;
      }
    });

    document.getElementById("pauseBtn").addEventListener("click", () => {
      this.togglePause();
    });

    document.getElementById("newGameBtn").addEventListener("click", () => {
      this.initGame();
    });

    document.getElementById("restartBtn").addEventListener("click", () => {
      this.initGame();
    });
  }

  spawnPiece() {
    if (!this.nextPiece) {
      this.nextPiece =
        this.pieces[Math.floor(Math.random() * this.pieces.length)];
    }

    this.currentPiece = JSON.parse(JSON.stringify(this.nextPiece));
    this.nextPiece =
      this.pieces[Math.floor(Math.random() * this.pieces.length)];

    this.pieceX =
      Math.floor(this.BOARD_WIDTH / 2) -
      Math.floor(this.currentPiece.shape[0].length / 2);
    this.pieceY = 0;

    if (!this.canMovePiece(0, 0)) {
      this.gameOver();
      return;
    }

    this.drawNextPiece();
  }

  canMovePiece(deltaX, deltaY, shape = null) {
    const pieceShape = shape || this.currentPiece.shape;
    const newX = this.pieceX + deltaX;
    const newY = this.pieceY + deltaY;

    for (let y = 0; y < pieceShape.length; y++) {
      for (let x = 0; x < pieceShape[y].length; x++) {
        if (pieceShape[y][x]) {
          const boardX = newX + x;
          const boardY = newY + y;

          if (
            boardX < 0 ||
            boardX >= this.BOARD_WIDTH ||
            boardY >= this.BOARD_HEIGHT ||
            (boardY >= 0 && this.board[boardY][boardX] !== 0)
          ) {
            return false;
          }
        }
      }
    }
    return true;
  }

  isValidPiecePosition() {
    if (!this.currentPiece || !this.currentPiece.shape) return false;

    for (let y = 0; y < this.currentPiece.shape.length; y++) {
      for (let x = 0; x < this.currentPiece.shape[y].length; x++) {
        if (this.currentPiece.shape[y][x]) {
          const boardX = this.pieceX + x;
          const boardY = this.pieceY + y;

          if (
            boardY >= this.BOARD_HEIGHT ||
            boardY < 0 ||
            boardX < 0 ||
            boardX >= this.BOARD_WIDTH
          ) {
            return false;
          }
        }
      }
    }
    return true;
  }

  movePiece(deltaX, deltaY) {
    if (this.canMovePiece(deltaX, deltaY)) {
      this.pieceX += deltaX;
      this.pieceY += deltaY;
      return true;
    }
    return false;
  }

  rotatePiece() {
    if (
      !this.currentPiece ||
      !this.currentPiece.shape ||
      this.currentPiece.shape.length === 0
    ) {
      return;
    }

    const rotated = this.currentPiece.shape[0].map((_, index) =>
      this.currentPiece.shape.map((row) => row[index]).reverse()
    );

    if (this.canMovePiece(0, 0, rotated)) {
      this.currentPiece.shape = rotated;
    } else {
      let wallKick = false;
      for (let offsetX = -1; offsetX <= 1 && !wallKick; offsetX++) {
        for (let offsetY = -1; offsetY <= 1 && !wallKick; offsetY++) {
          if (this.canMovePiece(offsetX, offsetY, rotated)) {
            this.pieceX += offsetX;
            this.pieceY += offsetY;
            this.currentPiece.shape = rotated;
            wallKick = true;
          }
        }
      }
    }
  }

  placePiece() {
    if (!this.isValidPiecePosition()) {
      this.gameOver();
      return;
    }

    for (let y = 0; y < this.currentPiece.shape.length; y++) {
      for (let x = 0; x < this.currentPiece.shape[y].length; x++) {
        if (this.currentPiece.shape[y][x]) {
          const boardX = this.pieceX + x;
          const boardY = this.pieceY + y;

          if (
            boardY >= 0 &&
            boardY < this.BOARD_HEIGHT &&
            boardX >= 0 &&
            boardX < this.BOARD_WIDTH
          ) {
            this.board[boardY][boardX] = this.currentPiece.color;
          }
        }
      }
    }

    this.clearLines();
    this.spawnPiece();
  }

  clearLines() {
    let linesCleared = 0;

    for (let y = this.BOARD_HEIGHT - 1; y >= 0; y--) {
      if (this.board[y].every((cell) => cell !== 0)) {
        this.board.splice(y, 1);
        this.board.unshift(Array(this.BOARD_WIDTH).fill(0));
        linesCleared++;
        y++;
      }
    }

    if (linesCleared > 0) {
      this.lines += linesCleared;

      const baseScore = [0, 100, 300, 500, 800][linesCleared] || 100;
      this.score += baseScore * this.level;

      this.level = Math.floor(this.lines / 10) + 1;
      this.dropInterval = Math.max(50, 1000 - (this.level - 1) * 100);
    }
  }

  gameLoop() {
    const now = Date.now();

    if (this.gameRunning && !this.gamePaused) {
      if (now - this.dropTime > this.dropInterval) {
        if (!this.movePiece(0, 1)) {
          if (this.isValidPiecePosition()) {
            this.placePiece();
          } else {
            this.gameOver();
          }
        }
        this.dropTime = now;
      }
    }

    this.draw();
    requestAnimationFrame(() => this.gameLoop());
  }

  draw() {
    // Clear the canvas
    this.ctx.fillStyle = "#000";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw placed pieces on the board
    for (let y = 0; y < this.BOARD_HEIGHT; y++) {
      for (let x = 0; x < this.BOARD_WIDTH; x++) {
        if (this.board[y][x]) {
          this.ctx.fillStyle = this.board[y][x];
          this.ctx.fillRect(
            x * this.CELL_SIZE,
            y * this.CELL_SIZE,
            this.CELL_SIZE - 1,
            this.CELL_SIZE - 1
          );
        }
      }
    }

    // Draw current falling piece
    if (this.currentPiece && this.gameRunning && !this.gamePaused) {
      this.ctx.fillStyle = this.currentPiece.color;
      for (let y = 0; y < this.currentPiece.shape.length; y++) {
        for (let x = 0; x < this.currentPiece.shape[y].length; x++) {
          if (this.currentPiece.shape[y][x]) {
            const drawX = (this.pieceX + x) * this.CELL_SIZE;
            const drawY = (this.pieceY + y) * this.CELL_SIZE;

            if (
              this.pieceY + y >= 0 &&
              this.pieceX + x >= 0 &&
              this.pieceX + x < this.BOARD_WIDTH &&
              this.pieceY + y < this.BOARD_HEIGHT
            ) {
              this.ctx.fillRect(
                drawX,
                drawY,
                this.CELL_SIZE - 1,
                this.CELL_SIZE - 1
              );
            }
          }
        }
      }
    }

    // Draw game board grid lines
    this.ctx.strokeStyle = "#333";
    this.ctx.lineWidth = 1;

    // Draw vertical grid lines (including left and right borders)
    for (let x = 0; x <= this.BOARD_WIDTH; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * this.CELL_SIZE, 0);
      this.ctx.lineTo(x * this.CELL_SIZE, this.BOARD_HEIGHT * this.CELL_SIZE);
      this.ctx.stroke();
    }

    // Draw horizontal grid lines (including top and bottom borders)
    for (let y = 0; y <= this.BOARD_HEIGHT; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * this.CELL_SIZE);
      this.ctx.lineTo(this.BOARD_WIDTH * this.CELL_SIZE, y * this.CELL_SIZE);
      this.ctx.stroke();
    }

    // Draw a border around the entire game area (inside the canvas)
    this.ctx.strokeStyle = "#fff";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(
      0,
      0,
      this.BOARD_WIDTH * this.CELL_SIZE,
      this.BOARD_HEIGHT * this.CELL_SIZE
    );
  }

  drawNextPiece() {
    this.nextCtx.fillStyle = "#000";
    this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);

    if (this.nextPiece) {
      const cellSize = 15;
      const offsetX =
        (this.nextCanvas.width - this.nextPiece.shape[0].length * cellSize) / 2;
      const offsetY =
        (this.nextCanvas.height - this.nextPiece.shape.length * cellSize) / 2;

      this.nextCtx.fillStyle = this.nextPiece.color;
      for (let y = 0; y < this.nextPiece.shape.length; y++) {
        for (let x = 0; x < this.nextPiece.shape[y].length; x++) {
          if (this.nextPiece.shape[y][x]) {
            this.nextCtx.fillRect(
              offsetX + x * cellSize,
              offsetY + y * cellSize,
              cellSize - 1,
              cellSize - 1
            );
          }
        }
      }
    }
  }

  updateDisplay() {
    document.getElementById("score").textContent = this.score;
    document.getElementById("level").textContent = this.level;
    document.getElementById("lines").textContent = this.lines;
  }

  togglePause() {
    if (!this.gameRunning) return;

    this.gamePaused = !this.gamePaused;
    const pauseScreen = document.getElementById("pauseScreen");

    if (this.gamePaused) {
      pauseScreen.classList.remove("hidden");
    } else {
      pauseScreen.classList.add("hidden");
    }
  }

  gameOver() {
    this.gameRunning = false;
    document.getElementById("finalScore").textContent = this.score;
    document.getElementById("gameOverScreen").classList.remove("hidden");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new TetrisGame();
});
