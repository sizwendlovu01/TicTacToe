export default function Square({ value, onClick, isWinning, isClickable }) {
  const classes = [
    'square',
    value === 'X' ? 'square--x' : value === 'O' ? 'square--o' : '',
    isWinning ? 'square--winning' : '',
    isClickable ? 'square--clickable' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} onClick={onClick} disabled={!isClickable}>
      {value}
    </button>
  );
}
