export default function MoveHistory({ history, stepNumber, playerNames, onJumpTo }) {
  if (history.length <= 1) return null;

  return (
    <div className="move-history">
      <h3 className="move-history__title">Move History</h3>
      <ol className="move-history__list">
        {history.map((_, step) => {
          const isCurrentStep = step === stepNumber;
          const mark = step % 2 === 0 ? 'O' : 'X'; // mark that was just placed
          const playerName = step === 0 ? '' : playerNames[mark];
          const label =
            step === 0 ? 'Game start' : `Move ${step} — ${playerName}`;

          return (
            <li key={step} className={`move-history__item ${isCurrentStep ? 'move-history__item--active' : ''}`}>
              <button
                className="move-history__btn"
                onClick={() => onJumpTo(step)}
              >
                {isCurrentStep ? <strong>{label}</strong> : label}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
