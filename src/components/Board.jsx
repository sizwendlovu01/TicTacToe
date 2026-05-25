import Square from './Square';

export default function Board({ board, winningLine, onSquareClick, isInteractive }) {
  return (
    <div className="board">
      {board.map((value, index) => (
        <Square
          key={index}
          value={value}
          onClick={() => onSquareClick(index)}
          isWinning={winningLine?.includes(index)}
          isClickable={isInteractive && value === null}
        />
      ))}
    </div>
  );
}
