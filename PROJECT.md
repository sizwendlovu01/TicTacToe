# TicTacToe — Engineering Overview

**Stack:** React 18 · Vite 7 · Vanilla CSS · Pure JavaScript  
**Architecture:** Single `useReducer` · Derived state · Framework-agnostic logic layer  
**AI:** Minimax (unbeatable) + Random (easy) · 450ms UX delay  

---

## What This Project Demonstrates

TicTacToe is a deliberately simple domain — which makes it the perfect canvas for showing *how* you engineer, not just *what* you can build. Anyone can make a working game with nine `useState` calls. The challenge here was to build it the way a production codebase should be built: one source of truth, clear separation of concerns, zero duplicated logic, and a state model that handles edge cases (time travel, AI, score integrity) without becoming a mess.

The result is an app clean enough to be used as a teaching reference without apology.

---

## Architecture Decision: Why `useReducer`

The core design choice was to centralise **all** game state in a single `useReducer` instead of distributing it across multiple `useState` hooks.

The alternative — a `useState` per concern — falls apart the moment features interact. When you add Undo, it needs to know about move history. When you add time travel, it interacts with scoring. When you add AI, it depends on whose turn it is. With scattered state, each of these interactions becomes a tangled web of effects and shared refs.

With `useReducer`, every state change in the entire application is expressed as a named action dispatched to one function. The logic for how state transitions is co-located, predictable, and testable in isolation. Components become pure presentational shells — they receive data as props and call `dispatch`. They own no logic.

This is the same architectural pattern that underpins Redux, Zustand, and XState. `useReducer` is that pattern without the dependency.

---

## Project Structure

```
src/
├── game/
│   ├── gameLogic.js     — Pure functions: calculateWinner, isDraw, AI algorithms
│   └── reducer.js       — State shape, all actions, all transitions
│
├── components/
│   ├── Square.jsx        — Single cell (value, winning highlight, clickable state)
│   ├── Board.jsx         — 3×3 grid composed from Square
│   ├── StatusBar.jsx     — Turn / winner / draw / thinking display
│   ├── Scoreboard.jsx    — X wins · Draws · O wins + reset
│   ├── PlayerSetup.jsx   — Name inputs, vs-computer toggle, AI difficulty
│   ├── Controls.jsx      — Restart + Undo
│   └── MoveHistory.jsx   — Clickable move list (time travel)
│
└── App.jsx              — useReducer, derived state, AI effect, layout
```

The logic layer (`gameLogic.js` and `reducer.js`) is **framework-agnostic pure JavaScript**. It has no React imports, no JSX, no DOM dependency. It could be extracted unchanged into a Node CLI, a test suite, a REST API, or a different UI framework. This is an intentional boundary — business logic should never be coupled to a rendering layer.

---

## Features

### Core Gameplay

| Feature | Implementation Note |
|---|---|
| 3×3 Board | Flat 9-element array — simple to iterate, index math is trivial |
| Turn Alternation | Derived from `stepNumber % 2`. Never stored separately — can't drift out of sync |
| Cell Protection | Disabled at the reducer level (guard clause) and the UI level (disabled prop) — two layers |
| Win Detection | Checks all 8 lines after every move. Returns `{ winner, line }` so the winning squares can be highlighted |
| Draw Detection | Board full + no winner. Checked in the same pass, never independently polled |
| Live Status | Displays current player, winner, draw, or "Computer is thinking…" depending on derived state |

### Restart

Resets the board and move history. Scores are intentionally **not** reset — a new game starts, not a new session. This is a deliberate product decision: the scoreboard tracks the session, not a single game. A separate "Reset Scores" button provides explicit control.

### Undo

Steps back one entry in the `history` array. In vs-Computer mode, it steps back **two** moves — undoing the computer's response alongside the human's move — so the human always retains their turn after an undo. Undo is disabled at move zero and during the computer's turn.

### Scoreboard

Tracks X wins, O wins, and draws across the entire session. Score integrity is enforced by a `gameScored` flag in state. This flag prevents a subtle bug: if a player time-travels back to before the winning move and replays it, the score would increment a second time without the guard. With `gameScored`, the outcome of each game is committed exactly once, regardless of what the player does with the history afterward.

### Player Names

Both players can be renamed up to 12 characters. Names propagate automatically to the status bar, scoreboard headers, and every entry in the move history list — there is no place in the UI that hardcodes "X" or "O" where a name should appear.

---

## State Management — Code Tour

### State Shape

```js
// src/game/reducer.js

const initialState = {
  history:      [{ board: Array(9).fill(null) }], // full snapshot after every move
  stepNumber:   0,                                 // index of the snapshot on screen
  scores:       { X: 0, O: 0, draws: 0 },
  playerNames:  { X: 'Player X', O: 'Player O' },
  vsComputer:   false,
  aiDifficulty: 'easy',    // 'easy' | 'hard'
  computerMark: 'O',
  gameScored:   false,     // score-integrity guard (see Scoreboard above)
};
```

`history` and `stepNumber` are the two load-bearing fields. Everything else that could be derived *is* derived — in `App.jsx`, at render time, with no extra state:

```js
// App.jsx — computed from history + stepNumber, never stored redundantly
const currentBoard  = history[stepNumber].board;
const currentPlayer = stepNumber % 2 === 0 ? 'X' : 'O';
const winResult     = calculateWinner(currentBoard);   // { winner, line } | null
const drawResult    = !winResult && isDraw(currentBoard);
const gameOver      = !!(winResult || drawResult);
const isComputerTurn = vsComputer && currentPlayer === computerMark && !gameOver;
```

Derived state cannot go stale. It is always consistent with the source of truth because it is recomputed from it on every render.

### Action Catalogue

```js
export const ACTIONS = {
  MAKE_MOVE:          'MAKE_MOVE',          // place a mark, detect end, commit score
  RESET:              'RESET',              // clear board, preserve scores
  UNDO:               'UNDO',              // step back 1 (or 2 in computer mode)
  JUMP_TO_MOVE:       'JUMP_TO_MOVE',      // time travel to any history index
  SET_PLAYER_NAME:    'SET_PLAYER_NAME',   // rename X or O
  TOGGLE_VS_COMPUTER: 'TOGGLE_VS_COMPUTER',// switch mode, reset board
  SET_AI_DIFFICULTY:  'SET_AI_DIFFICULTY', // easy/hard, reset board
  RESET_SCORES:       'RESET_SCORES',      // zero all scores
};
```

Every mutation in the application is one of these. There are no inline `setState` calls, no imperative mutations, no logic that lives outside the reducer.

### The `MAKE_MOVE` Case

This is where most of the logic lives. It handles move validation, history branching, win/draw detection, and score commitment in one atomic transition:

```js
case ACTIONS.MAKE_MOVE: {
  const { index } = action.payload;

  // Slice at current step — supports branching from any point in history
  const history = state.history.slice(0, state.stepNumber + 1);
  const currentBoard = history[history.length - 1].board;

  // Guard: reject invalid moves silently (filled cell or game already over)
  if (currentBoard[index] !== null || calculateWinner(currentBoard)) return state;

  const mark = state.stepNumber % 2 === 0 ? 'X' : 'O';
  const nextBoard = currentBoard.slice();
  nextBoard[index] = mark;

  const winResult  = calculateWinner(nextBoard);
  const drawResult = !winResult && isDraw(nextBoard);
  const gameEnded  = !!(winResult || drawResult);

  // Commit score exactly once per game regardless of subsequent undo/time-travel
  let { scores, gameScored } = state;
  if (gameEnded && !gameScored) {
    scores = { ...scores };
    if (winResult) scores[winResult.winner]++;
    else           scores.draws++;
    gameScored = true;
  }

  return {
    ...state,
    history: [...history, { board: nextBoard }],
    stepNumber: state.stepNumber + 1,
    scores,
    gameScored,
  };
}
```

### Undo, Reset, and Time Travel

```js
// Undo: step back 1 move, or 2 in computer mode
case ACTIONS.UNDO: {
  if (state.stepNumber === 0) return state;
  const stepsBack = state.vsComputer && state.stepNumber >= 2 ? 2 : 1;
  return { ...state, stepNumber: state.stepNumber - stepsBack };
}

// Reset: new game, same session
case ACTIONS.RESET:
  return { ...state, history: [{ board: Array(9).fill(null) }], stepNumber: 0, gameScored: false };

// Jump: time travel is a single field update
case ACTIONS.JUMP_TO_MOVE:
  return { ...state, stepNumber: action.payload.step };
```

Time travel costs one line because the design pays for it upfront — every board state is already in `history`.

---

## Advanced Features

### Play vs Computer

When toggled on, the human plays X and the computer plays O. The AI move is driven by a `useEffect` that watches for `isComputerTurn` becoming true. A 450ms delay makes the computer feel considered rather than instant:

```js
// App.jsx
useEffect(() => {
  if (!isComputerTurn) return;

  const timer = setTimeout(() => {
    const move = aiDifficulty === 'hard'
      ? getMiniMaxMove(currentBoard, computerMark)   // optimal play
      : getRandomMove(currentBoard);                  // random empty square

    if (move !== null) dispatch({ type: ACTIONS.MAKE_MOVE, payload: { index: move } });
  }, 450);

  return () => clearTimeout(timer); // prevent stale dispatch on fast re-renders
}, [isComputerTurn, stepNumber]);
```

The `clearTimeout` cleanup in the effect return is not optional. Without it, a rapid undo during the AI's thinking window would dispatch a move onto the wrong board state.

**Easy Mode** — random empty square. Trivial to beat, useful for casual play or testing.

**Hard Mode — Minimax**

Minimax is a decision-tree algorithm that treats the game as a zero-sum adversarial search. The AI recursively simulates every possible sequence of moves to terminal state, scoring each outcome: win (+10), loss (−10), draw (0). Depth is subtracted from wins (and added to losses) so the algorithm prefers faster wins and slower losses — it does not just find *a* winning path, it finds the *shortest* one.

```js
// src/game/gameLogic.js
export function getMiniMaxMove(board, aiMark) {
  const humanMark = aiMark === 'X' ? 'O' : 'X';

  function score(b, depth) {
    const result = calculateWinner(b);
    if (result) return result.winner === aiMark ? 10 - depth : depth - 10;
    if (b.every((c) => c !== null)) return 0;
    return null; // game not over
  }

  function minimax(b, isMaximizing, depth) {
    const terminal = score(b, depth);
    if (terminal !== null) return terminal;

    const mark = isMaximizing ? aiMark : humanMark;
    let best = isMaximizing ? -Infinity : Infinity;

    for (let i = 0; i < 9; i++) {
      if (b[i] !== null) continue;
      b[i] = mark;                                    // try the move
      const val = minimax(b, !isMaximizing, depth + 1);
      b[i] = null;                                    // restore (no array copies needed)
      best = isMaximizing ? Math.max(best, val) : Math.min(best, val);
    }
    return best;
  }

  // Pick the root move with the best score
  let bestScore = -Infinity, bestMove = null;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue;
    board[i] = aiMark;
    const val = minimax(board, false, 0);
    board[i] = null;
    if (val > bestScore) { bestScore = val; bestMove = i; }
  }
  return bestMove;
}
```

On a 3×3 board there are at most 9! = 362,880 leaf nodes. Minimax searches them exhaustively with in-place mutation (no board copies at each node), keeping memory usage flat. The result is an AI that is mathematically unbeatable — the best outcome a human can achieve against it on Hard is a draw.

### Move History + Time Travel

Every call to `MAKE_MOVE` appends a board snapshot to the `history` array. The Move History sidebar renders one button per entry. Clicking any button dispatches `JUMP_TO_MOVE`, updating `stepNumber` and immediately rendering that board state — no replay, no animation, no reconstruction.

```
history: [ □□□□□□□□□,  X□□□□□□□□,  X□□□O□□□□,  X□X□O□□□□  ... ]
                                                    ↑
                                            stepNumber = 3
                                   (moves beyond 3 still exist in memory
                                    and will be branched/overwritten
                                    on the next MAKE_MOVE)
```

If a player jumps back to move 3 and makes a different move, `MAKE_MOVE` slices `history` at `stepNumber + 1` before appending — cleanly discarding the now-diverged branch. This is the same pattern the official React documentation uses to introduce time-travel, implemented here with score integrity guards and AI integration on top.

---

## Engineering Principles Applied

| Principle | Where It Shows |
|---|---|
| Single source of truth | One `useReducer`, zero duplicated state |
| Derived over stored | `currentPlayer`, `winResult`, `gameOver` computed at render, never cached in state |
| Pure functions | `calculateWinner`, `isDraw`, `getMiniMaxMove` — same input always gives same output |
| Separation of concerns | Logic layer has no React imports; components have no game logic |
| Defensive state transitions | `MAKE_MOVE` guard clauses reject invalid moves before touching state |
| Idempotent actions | `RESET` and `JUMP_TO_MOVE` produce the same state given the same inputs, every time |
| No over-engineering | No context, no external library, no abstraction beyond what the feature requires |

---

## Running the Project

```bash
npm install
npm run dev      # development server at localhost:5173
npm run build    # production build → dist/
npm run preview  # serve production build locally
```

Build output: **149 kB JS · 9.6 kB CSS** (gzipped: 48 kB · 2.4 kB). Zero runtime dependencies beyond React.
