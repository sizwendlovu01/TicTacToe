export const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],             // diagonals
];

// Returns { winner: 'X'|'O', line: [a,b,c] } or null
export function calculateWinner(board) {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  return null;
}

export function isDraw(board) {
  return board.every((cell) => cell !== null) && !calculateWinner(board);
}

export function getEmptySquares(board) {
  return board.reduce((acc, cell, i) => (cell === null ? [...acc, i] : acc), []);
}

// Easy AI: random empty square
export function getRandomMove(board) {
  const empty = getEmptySquares(board);
  if (empty.length === 0) return null;
  return empty[Math.floor(Math.random() * empty.length)];
}

// Hard AI: minimax
export function getMiniMaxMove(board, aiMark) {
  const humanMark = aiMark === 'X' ? 'O' : 'X';

  function score(b, depth) {
    const result = calculateWinner(b);
    if (result) return result.winner === aiMark ? 10 - depth : depth - 10;
    if (b.every((c) => c !== null)) return 0;
    return null;
  }

  function minimax(b, isMaximizing, depth) {
    const terminal = score(b, depth);
    if (terminal !== null) return terminal;

    const mark = isMaximizing ? aiMark : humanMark;
    let best = isMaximizing ? -Infinity : Infinity;

    for (let i = 0; i < 9; i++) {
      if (b[i] !== null) continue;
      b[i] = mark;
      const val = minimax(b, !isMaximizing, depth + 1);
      b[i] = null;
      best = isMaximizing ? Math.max(best, val) : Math.min(best, val);
    }
    return best;
  }

  let bestScore = -Infinity;
  let bestMove = null;
  const boardCopy = board.slice();

  for (let i = 0; i < 9; i++) {
    if (boardCopy[i] !== null) continue;
    boardCopy[i] = aiMark;
    const val = minimax(boardCopy, false, 0);
    boardCopy[i] = null;
    if (val > bestScore) {
      bestScore = val;
      bestMove = i;
    }
  }

  return bestMove;
}
