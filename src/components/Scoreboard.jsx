export default function Scoreboard({ scores, playerNames, onResetScores }) {
  return (
    <div className="scoreboard">
      <h3 className="scoreboard__title">Scoreboard</h3>
      <div className="scoreboard__grid">
        <div className="score-card score-card--x">
          <span className="score-card__name">{playerNames.X}</span>
          <span className="score-card__value">{scores.X}</span>
        </div>
        <div className="score-card score-card--draws">
          <span className="score-card__name">Draws</span>
          <span className="score-card__value">{scores.draws}</span>
        </div>
        <div className="score-card score-card--o">
          <span className="score-card__name">{playerNames.O}</span>
          <span className="score-card__value">{scores.O}</span>
        </div>
      </div>
      <button className="btn btn--ghost btn--sm" onClick={onResetScores}>
        Reset Scores
      </button>
    </div>
  );
}
