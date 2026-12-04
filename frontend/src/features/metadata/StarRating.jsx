// 10 stars, filled up to `level`. the number is spoken as text, since stars alone aren't readable
// by a screen reader (and colour/shape alone shouldn't carry the meaning).

const MAX = 10;

export default function StarRating({ level, max = MAX }) {
  return (
    <span className="stars" role="img" aria-label={`${level} out of ${max}`}>
      <span aria-hidden="true">
        {"★".repeat(level)}
        {"☆".repeat(max - level)}
      </span>
    </span>
  );
}