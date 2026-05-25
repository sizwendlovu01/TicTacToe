import { useReducer, useEffect } from 'react';
import { gameReducer, initialState, ACTIONS } from './game/reducer';
import { calculateWinner, isDraw, getRandomMove, getMiniMaxMove } from './game/gameLogic';
import Board from './components/Board';
import StatusBar from './components/StatusBar';
import Scoreboard from './components/Scoreboard';
import PlayerSetup from './components/PlayerSetup';
import Controls from './components/Controls';
import MoveHistory from './components/MoveHistory';
import './App.css';

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const { history, stepNumber, scores, playerNames, vsComputer, aiDifficulty, computerMark } = state;

  // Derived state — computed from history, never stored redundantly
  const currentBoard = history[stepNumber].board;
  const currentPlayerMark = stepNumber % 2 === 0 ? 'X' : 'O';
  const winResult = calculateWinner(currentBoard);
  const drawResult = !winResult && isDraw(currentBoard);
  const gameOver = !!(winResult || drawResult);
  const isComputerTurn = vsComputer && currentPlayerMark === computerMark && !gameOver;
  const canUndo = stepNumber > 0 && !isComputerTurn;

  // AI move trigger
  useEffect(() => {
    if (!isComputerTurn) return;

    const timer = setTimeout(() => {
      const move =
        aiDifficulty === 'hard'
          ? getMiniMaxMove(currentBoard, computerMark)
          : getRandomMove(currentBoard);

      if (move !== null) {
        dispatch({ type: ACTIONS.MAKE_MOVE, payload: { index: move } });
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [isComputerTurn, stepNumber]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleSquareClick(index) {
    if (gameOver || isComputerTurn) return;
    dispatch({ type: ACTIONS.MAKE_MOVE, payload: { index } });
  }

  function handleReset() {
    dispatch({ type: ACTIONS.RESET });
  }

  function handleUndo() {
    dispatch({ type: ACTIONS.UNDO });
  }

  function handleJumpTo(step) {
    dispatch({ type: ACTIONS.JUMP_TO_MOVE, payload: { step } });
  }

  function handleNameChange(mark, name) {
    dispatch({ type: ACTIONS.SET_PLAYER_NAME, payload: { mark, name } });
  }

  function handleToggleVsComputer() {
    dispatch({ type: ACTIONS.TOGGLE_VS_COMPUTER });
  }

  function handleDifficultyChange(difficulty) {
    dispatch({ type: ACTIONS.SET_AI_DIFFICULTY, payload: { difficulty } });
  }

  function handleResetScores() {
    dispatch({ type: ACTIONS.RESET_SCORES });
  }

  // Update player O name when switching to/from computer
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_PLAYER_NAME,
      payload: { mark: 'O', name: vsComputer ? 'Computer' : 'Player O' },
    });
  }, [vsComputer]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">
          <span className="title-x">X</span>
          <span className="title-sep"> / </span>
          <span className="title-o">O</span>
          <span className="title-rest"> TicTacToe</span>
        </h1>
      </header>

      <main className="app__main">
        <aside className="app__sidebar app__sidebar--left">
          <PlayerSetup
            playerNames={playerNames}
            vsComputer={vsComputer}
            aiDifficulty={aiDifficulty}
            onNameChange={handleNameChange}
            onToggleVsComputer={handleToggleVsComputer}
            onDifficultyChange={handleDifficultyChange}
          />
          <Scoreboard
            scores={scores}
            playerNames={playerNames}
            onResetScores={handleResetScores}
          />
        </aside>

        <section className="app__game">
          <StatusBar
            winner={winResult?.winner}
            isDraw={drawResult}
            currentPlayer={currentPlayerMark}
            playerNames={playerNames}
            isComputerTurn={isComputerTurn}
          />
          <Board
            board={currentBoard}
            winningLine={winResult?.line}
            onSquareClick={handleSquareClick}
            isInteractive={!gameOver && !isComputerTurn}
          />
          <Controls
            onReset={handleReset}
            onUndo={handleUndo}
            canUndo={canUndo}
          />
        </section>

        <aside className="app__sidebar app__sidebar--right">
          <MoveHistory
            history={history}
            stepNumber={stepNumber}
            playerNames={playerNames}
            onJumpTo={handleJumpTo}
          />
        </aside>
      </main>
    </div>
  );
}
