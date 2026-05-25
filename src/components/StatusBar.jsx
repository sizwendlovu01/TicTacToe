export default function StatusBar({ winner, isDraw, currentPlayer, playerNames, isComputerTurn }) {
  let message;
  let statusClass = 'status-bar';

  if (winner) {
    message = `🏆 ${playerNames[winner]} wins!`;
    statusClass += ' status-bar--winner';
  } else if (isDraw) {
    message = "🤝 It's a draw!";
    statusClass += ' status-bar--draw';
  } else if (isComputerTurn) {
    message = '🤖 Computer is thinking…';
    statusClass += ' status-bar--thinking';
  } else {
    message = `Next: ${playerNames[currentPlayer]}`;
    statusClass += currentPlayer === 'X' ? ' status-bar--x' : ' status-bar--o';
  }

  return (
    <div className={statusClass}>
      <span>{message}</span>
    </div>
  );
}
