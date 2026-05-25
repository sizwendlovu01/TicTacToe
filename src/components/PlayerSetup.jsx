export default function PlayerSetup({
  playerNames,
  vsComputer,
  aiDifficulty,
  onNameChange,
  onToggleVsComputer,
  onDifficultyChange,
}) {
  return (
    <div className="player-setup">
      <h3 className="player-setup__title">Players</h3>
      <div className="player-setup__inputs">
        <label className="input-group input-group--x">
          <span className="input-group__label">✕</span>
          <input
            className="input-group__field"
            type="text"
            maxLength={12}
            value={playerNames.X}
            onChange={(e) => onNameChange('X', e.target.value)}
          />
        </label>
        <span className="vs-label">vs</span>
        <label className="input-group input-group--o">
          <span className="input-group__label">○</span>
          <input
            className="input-group__field"
            type="text"
            maxLength={12}
            value={playerNames.O}
            onChange={(e) => onNameChange('O', e.target.value)}
            disabled={vsComputer}
          />
        </label>
      </div>

      <div className="player-setup__options">
        <label className="toggle">
          <input
            type="checkbox"
            checked={vsComputer}
            onChange={onToggleVsComputer}
          />
          <span className="toggle__track" />
          <span className="toggle__label">Play vs Computer</span>
        </label>

        {vsComputer && (
          <div className="difficulty-select">
            <span className="difficulty-select__label">AI Difficulty:</span>
            <div className="difficulty-select__buttons">
              <button
                className={`btn btn--sm ${aiDifficulty === 'easy' ? 'btn--active' : 'btn--outline'}`}
                onClick={() => onDifficultyChange('easy')}
              >
                Easy
              </button>
              <button
                className={`btn btn--sm ${aiDifficulty === 'hard' ? 'btn--active' : 'btn--outline'}`}
                onClick={() => onDifficultyChange('hard')}
              >
                Hard (Minimax)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
