export default function Controls({ onReset, onUndo, canUndo }) {
  return (
    <div className="controls">
      <button className="btn btn--primary" onClick={onReset}>
        🔁 Restart
      </button>
      <button className="btn btn--secondary" onClick={onUndo} disabled={!canUndo}>
        ⏪ Undo
      </button>
    </div>
  );
}
