// Letras grandes que flotan despacio en el fondo (inicio de sesión y toda la app).
const LETRAS: [string, number, number, number, number][] = [
  ['A', 6, 4, 90, -12], ['B', 38, -4, 110, 8], ['Z', 84, 20, 100, 14], ['F', 90, 38, 130, -6], ['L', 16, 52, 140, -8],
  ['V', 26, 58, 100, 10], ['G', 25, 40, 80, 0], ['C', 70, 28, 70, 4], ['N', 72, 62, 120, -10], ['B', 84, 54, 120, 12],
  ['A', 86, 70, 110, -14], ['I', 76, 80, 130, 6], ['R', 28, 74, 60, 0], ['A', 12, 82, 110, 16], ['Q', 4, 14, 70, 8],
  ['T', 60, 8, 60, -4], ['J', 40, 86, 90, 0], ['X', 80, 4, 90, 30], ['Ñ', 52, 44, 100, -6], ['M', 46, 18, 80, 10],
];

export function LetrasFlotantes({ opacidad = 0.16, className = '' }: { opacidad?: number; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}>
      {LETRAS.map(([letra, x, y, tam, giro], i) => (
        <span
          key={i}
          className="letra-flotante absolute font-serif font-bold"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            fontSize: tam,
            opacity: opacidad,
            color: i % 2 ? 'var(--leche)' : 'var(--medio)',
            ['--giro' as string]: `${giro}deg`,
            animationDelay: `${(i % 7) * -1.3}s`,
            animationDuration: `${8 + (i % 5) * 1.5}s`,
          }}
        >
          {letra}
        </span>
      ))}
    </div>
  );
}
