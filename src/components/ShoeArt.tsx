type ShoeArtProps = {
  kind: string;
  color: string;
  className?: string;
};

export function ShoeArt({ kind, color, className }: ShoeArtProps) {
  const sole = "#2A211C";
  const shine = "rgba(255,255,255,0.28)";

  return (
    <svg viewBox="0 0 240 160" className={className} aria-hidden="true">
      <ellipse cx="124" cy="138" rx="78" ry="8" fill="rgba(42,33,28,0.08)" />
      {kind === "scarpin" && (
        <>
          <path d="M38 108c18-8 42-46 78-52 28-4 52 8 78 28 8 6 18 10 28 8 4 8-2 18-14 20H52c-12 0-20-6-14-4z" fill={color} />
          <path d="M46 112h156c8 0 12 6 8 12H54c-10 0-16-6-8-12z" fill={sole} />
          <path d="M188 92c8 10 10 22 4 32" stroke={sole} strokeWidth="6" fill="none" />
          <path d="M92 70c18-8 40-8 58 2" stroke={shine} strokeWidth="6" fill="none" />
        </>
      )}
      {kind === "sandalia" && (
        <>
          <path d="M48 108c22-4 40-10 62-8 28 2 52 10 86 8 10 0 16 8 10 14H56c-12 0-16-8-8-14z" fill={color} />
          <path d="M54 114h148c8 0 10 8 4 12H60c-10 0-14-6-6-12z" fill={sole} />
          <path d="M86 108c8-28 18-46 28-50" stroke={color} strokeWidth="7" fill="none" />
          <path d="M128 104c-4-22 6-40 22-48" stroke={color} strokeWidth="7" fill="none" />
          <path d="M168 106c10-8 22-10 34-6" stroke={color} strokeWidth="6" fill="none" />
          <path d="M196 96c6 10 6 20 0 28" stroke={sole} strokeWidth="5" fill="none" />
        </>
      )}
      {kind === "mule" && (
        <>
          <path d="M42 104c24-18 58-28 96-22 30 4 52 16 70 28 6 8-2 16-14 16H54c-14 0-20-12-12-22z" fill={color} />
          <path d="M50 114h154c8 0 10 8 4 12H56c-10 0-14-6-6-12z" fill={sole} />
          <path d="M78 96c22-10 48-12 70-4" stroke={shine} strokeWidth="6" fill="none" />
          <path d="M176 108c8 8 8 16 2 22" stroke={sole} strokeWidth="5" fill="none" />
        </>
      )}
      {kind === "bota" && (
        <>
          <path d="M78 38h52c8 0 12 8 12 16v42c18 4 40 12 58 22 8 6 4 16-8 16H70c-12 0-18-10-10-18 10-10 18-18 18-32V54c0-10 4-16 0-16z" fill={color} />
          <path d="M62 118h148c8 0 12 8 6 12H68c-10 0-14-6-6-12z" fill={sole} />
          <path d="M92 48h28" stroke={shine} strokeWidth="5" />
          <path d="M132 56v40" stroke={sole} strokeWidth="3" />
        </>
      )}
      {kind === "sapatilha" && (
        <>
          <path d="M40 112c20-16 52-28 90-26 34 2 62 12 82 24 6 8-2 16-14 16H52c-14 0-20-8-12-14z" fill={color} />
          <path d="M48 118h156c8 0 10 6 4 10H54c-10 0-14-4-6-10z" fill={sole} />
          <path d="M108 96c10-8 22-8 30 0-8 8-22 8-30 0z" fill={shine} />
        </>
      )}
      {kind === "tenis" && (
        <>
          <path d="M36 108c16-20 48-36 86-34 32 2 62 14 86 30 8 8 2 18-12 18H48c-14 0-20-8-12-14z" fill={color} />
          <path d="M42 116h164c10 0 14 8 6 14H50c-12 0-16-6-8-14z" fill={sole} />
          <path d="M78 96h54" stroke={sole} strokeWidth="3" />
          <path d="M86 88h40" stroke={sole} strokeWidth="3" />
          <path d="M70 108c20-8 48-10 78-4" stroke={shine} strokeWidth="5" fill="none" />
        </>
      )}
    </svg>
  );
}
