import { useState } from 'react';

export default function StarRating({ value, onChange, readonly = false, size = 20 }) {
  const [hovered, setHovered] = useState(0);

  const display = readonly ? value : (hovered || value || 0);

  return (
    <div
      className="star-rating"
      style={{ display: 'inline-flex', gap: 2, cursor: readonly ? 'default' : 'pointer' }}
      onMouseLeave={() => !readonly && setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = readonly
          ? n <= Math.floor(display) || (n === Math.ceil(display) && display % 1 >= 0.5)
          : n <= display;
        return (
          <span
            key={n}
            style={{
              fontSize: size,
              lineHeight: 1,
              color: filled ? '#f5a623' : 'var(--border-strong)',
              transition: 'color 0.1s',
              userSelect: 'none',
            }}
            onMouseEnter={() => !readonly && setHovered(n)}
            onClick={() => {
              if (readonly) return;
              onChange(value === n ? 0 : n);
            }}
          >
            ★
          </span>
        );
      })}
    </div>
  );
}
