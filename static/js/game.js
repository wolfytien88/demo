const ROWS = 10;
const COLS = 10;
const MINES = 10;

let board = [];
let gameOver = false;

function initBoard() {
    board = [];
    for (let i = 0; i < ROWS; i++) {
        board[i] = [];
        for (let j = 0; j < COLS; j++) {
            board[i][j] = {
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0
            };
        }
    }
    placeMines();
    calculateNeighbors();
}

function placeMines() {
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        const row = Math.floor(Math.random() * ROWS);
        const col = Math.floor(Math.random() * COLS);
        if (!board[row][col].isMine) {
            board[row][col].isMine = true;
            minesPlaced++;
        }
    }
}

function calculateNeighbors() {
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            if (!board[i][j].isMine) {
                let count = 0;
                for (let di = -1; di <= 1; di++) {
                    for (let dj = -1; dj <= 1; dj++) {
                        const ni = i + di;
                        const nj = j + dj;
                        if (ni >= 0 && ni < ROWS && nj >= 0 && nj < COLS && board[ni][nj].isMine) {
                            count++;
                        }
                    }
                }
                board[i][j].neighborMines = count;
            }
        }
    }
}

function renderBoard() {
    const boardElement = document.getElementById('board');
    boardElement.innerHTML = '';
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.col = j;
            if (board[i][j].isRevealed) {
                cell.classList.add('revealed');
                if (board[i][j].isMine) {
                    cell.classList.add('mine');
                    cell.textContent = '💣';
                } else if (board[i][j].neighborMines > 0) {
                    cell.textContent = board[i][j].neighborMines;
                }
            } else if (board[i][j].isFlagged) {
                cell.classList.add('flag');
                cell.textContent = '🚩';
            }
            cell.addEventListener('click', () => revealCell(i, j));
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                flagCell(i, j);
            });
            boardElement.appendChild(cell);
        }
        boardElement.appendChild(document.createElement('br'));
    }
}

function revealCell(row, col) {
    if (gameOver || board[row][col].isRevealed || board[row][col].isFlagged) return;
    board[row][col].isRevealed = true;
    if (board[row][col].isMine) {
        gameOver = true;
        document.getElementById('status').textContent = '遊戲結束！你踩到地雷了。';
        revealAllMines();
    } else {
        if (board[row][col].neighborMines === 0) {
            revealNeighbors(row, col);
        }
        checkWin();
    }
    renderBoard();
}

function revealNeighbors(row, col) {
    for (let di = -1; di <= 1; di++) {
        for (let dj = -1; dj <= 1; dj++) {
            const ni = row + di;
            const nj = col + dj;
            if (ni >= 0 && ni < ROWS && nj >= 0 && nj < COLS && !board[ni][nj].isRevealed && !board[ni][nj].isFlagged) {
                revealCell(ni, nj);
            }
        }
    }
}

function flagCell(row, col) {
    if (gameOver || board[row][col].isRevealed) return;
    board[row][col].isFlagged = !board[row][col].isFlagged;
    renderBoard();
}

function revealAllMines() {
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            if (board[i][j].isMine) {
                board[i][j].isRevealed = true;
            }
        }
    }
}

function checkWin() {
    let revealedCells = 0;
    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            if (board[i][j].isRevealed) {
                revealedCells++;
            }
        }
    }
    if (revealedCells === ROWS * COLS - MINES) {
        gameOver = true;
        document.getElementById('status').textContent = '恭喜！你贏了！';
    }
}

function resetGame() {
    gameOver = false;
    document.getElementById('status').textContent = '遊戲進行中';
    initBoard();
    renderBoard();
}

document.getElementById('reset').addEventListener('click', resetGame);

initBoard();
renderBoard();