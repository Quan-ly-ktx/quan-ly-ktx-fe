export function QrCode({ seed }: { seed: string }) {
  const n = 25;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) >>> 8) / 16777216;
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const finderPattern = (x: number, y: number) => {
    const border = x === 0 || x === 6 || y === 0 || y === 6;
    const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
    return border || center;
  };

  const grid: boolean[][] = [];
  for (let r = 0; r < n; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < n; c++) {
      if (finder(c, r)) {
        const lx = c >= n - 7 ? c - (n - 7) : c;
        const ly = r >= n - 7 ? r - (n - 7) : r;
        row.push(finderPattern(lx, ly));
      } else if (r === 6 || c === 6) {
        row.push((r + c) % 2 === 0);
      } else {
        row.push(rnd() > 0.45);
      }
    }
    grid.push(row);
  }

  const s = 6;
  const size = n * s;

  return (
    <div className="relative inline-block rounded-md border border-slate-200 bg-white p-3 shadow-xs">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="size-48 sm:size-52"
        role="img"
        aria-label="Mã QR thanh toán VietQR"
      >
        <rect width={size} height={size} fill="#ffffff" />
        {grid.flatMap((row, r) =>
          row.map((on, c) =>
            on ? (
              <rect
                key={`${r}-${c}`}
                x={c * s}
                y={r * s}
                width={s}
                height={s}
                fill="#0f172a"
              />
            ) : null
          )
        )}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="rounded-xs border border-brand-200 bg-white px-1.5 py-0.5 font-mono text-[9px] font-bold text-brand-600 shadow-xs">
          VietQR
        </span>
      </div>
    </div>
  );
}
