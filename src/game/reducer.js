import { calculateWinner, isDraw } from './gameLogic';

export const ACTIONS = {
  MAKE_MOVE: 'MAKE_MOVE',
  RESET: 'RESET',
  UNDO: 'UNDO',
  JUMP_TO_MOVE: 'JUMP_TO_MOVE',
  SET_PLAYER_NAME: 'SET_PLAYER_NAME',
  TOGGLE_VS_COMPUTER: 'TOGGLE_VS_COMPUTER',
  SET_AI_DIFFICULTY: 'SET_AI_DIFFICULTY',
  RESET_SCORES: 'RESET_SCORES',
};

const EMPTY_BOARD = Array(9).fill(null);

export const initialState = {
  // history[i].board is the board after move i (history[0] is the initial empty board)
  history: [{ board: EMPTY_BOARD }],
  stepNumber: 0,
  scores: { X: 0, O: 0, draws: 0 },
  playerNames: { X: 'Player X', O: 'Player O' },
  vsComputer: false,
  aiDifficulty: 'easy', // 'easy' | 'hard'
  computerMark: 'O',
  // Tracks whether the current game's outcome was already scored
  // so undo/time-travel never causes double-counting
  gameScored: false,
};

export function gameReducer(state, action) {
  switch (action.type) {
    case ACTIONS.MAKE_MOVE: {
      const { index } = action.payload;
      // Slice history to current position (handles time-travel branching)
      const history = state.history.slice(0, state.stepNumber + 1);
      const currentBoard = history[history.length - 1].board;

      // Guard: cell taken or game already won
      if (currentBoard[index] !== null || calculateWinner(currentBoard)) {
        return state;
      }

      const mark = state.stepNumber % 2 === 0 ? 'X' : 'O';
      const nextBoard = currentBoard.slice();
      nextBoard[index] = mark;

      const winResult = calculateWinner(nextBoard);
      const drawResult = !winResult && isDraw(nextBoard);
      const gameEnded = !!(winResult || drawResult);

      // Only update scores once per game (not on re-reached outcomes after time travel)
      let scores = state.scores;
      let gameScored = state.gameScored;
      if (gameEnded && !gameScored) {
        scores = { ...state.scores };
        if (winResult) scores[winResult.winner]++;
        else if (drawResult) scores.draws++;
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

    case ACTIONS.RESET: {
      return {
        ...state,
        history: [{ board: EMPTY_BOARD }],
        stepNumber: 0,
        gameScored: false,
      };
    }

    case ACTIONS.UNDO: {
      if (state.stepNumber === 0) return state;
      // In vs-computer mode, undo 2 moves so the human retains their turn
      const stepsBack = state.vsComputer && state.stepNumber >= 2 ? 2 : 1;
      return {
        ...state,
        stepNumber: state.stepNumber - stepsBack,
      };
    }

    case ACTIONS.JUMP_TO_MOVE: {
      return {
        ...state,
        stepNumber: action.payload.step,
      };
    }

    case ACTIONS.SET_PLAYER_NAME: {
      return {
        ...state,
        playerNames: {
          ...state.playerNames,
          [action.payload.mark]: action.payload.name,
        },
      };
    }

    case ACTIONS.TOGGLE_VS_COMPUTER: {
      // Reset game when toggling mode
      return {
        ...state,
        vsComputer: !state.vsComputer,
        history: [{ board: EMPTY_BOARD }],
        stepNumber: 0,
        gameScored: false,
      };
    }

    case ACTIONS.SET_AI_DIFFICULTY: {
      return {
        ...state,
        aiDifficulty: action.payload.difficulty,
        history: [{ board: EMPTY_BOARD }],
        stepNumber: 0,
        gameScored: false,
      };
    }

    case ACTIONS.RESET_SCORES: {
      return {
        ...state,
        scores: { X: 0, O: 0, draws: 0 },
      };
    }

    default:
      return state;
  }
}
