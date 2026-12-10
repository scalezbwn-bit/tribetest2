import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEFEA] via-[#E6E6DF] to-[#DCDCD3] text-[#141413]/70 p-6 ${className}`}
      >
        <Coffee className="w-7 h-7 stroke-[1.5] text-[#523018] mb-2" aria-hidden="true" />
        <span className="font-display text-sm font-semibold text-center text-[#141413]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

interface TypographicVisualCardProps {
  indexLabel: string;
  originMeta: string;
  roastLevel?: string;
  elevation?: string;
  tastingNotes: string;
  motif?: 'espresso' | 'tea' | 'pastry' | 'beans';
}

export function TypographicVisualCard({
  indexLabel,
  originMeta,
  roastLevel,
  elevation,
  tastingNotes,
  motif = 'espresso',
}: TypographicVisualCardProps) {
  return (
    <div className="w-full h-full bg-[#F1F1EC] p-6 flex flex-col justify-between relative overflow-hidden border-b border-zinc-200/80">
      <div className="flex items-start justify-between gap-4">
        <span className="font-mono text-xs tracking-wide text-zinc-500 tabular-nums">
          Lot {indexLabel}
        </span>
        <MotifIllustration motif={motif} />
      </div>

      <div className="space-y-2.5 pt-4">
        <div className="text-xs text-zinc-600 font-medium">{originMeta}</div>
        <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono tabular-nums">
          {roastLevel && <span>{roastLevel}</span>}
          {roastLevel && elevation && <span aria-hidden="true">/</span>}
          {elevation && <span>{elevation}</span>}
        </div>
        <p className="text-xs text-zinc-700 leading-relaxed pt-1 border-t border-zinc-200">
          {tastingNotes}
        </p>
      </div>
    </div>
  );
}

function MotifIllustration({ motif }: { motif: 'espresso' | 'tea' | 'pastry' | 'beans' }) {
  if (motif === 'tea') {
    return (
      <svg
        viewBox="0 0 48 48"
        className="w-10 h-10 text-[#523018]/80 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <path d="M12 18h24v12a12 12 0 0 1-24 0V18Z" />
        <path d="M18 10c0 3 2 4 2 6M24 8c0 3 2 4 2 6M30 10c0 3 2 4 2 6" strokeLinecap="round" />
        <path d="M14 40h20" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === 'pastry') {
    return (
      <svg
        viewBox="0 0 48 48"
        className="w-10 h-10 text-[#523018]/80 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <path d="M8 29c4-9 10-14 16-14s12 5 16 14c-4 3-9 4-16 4s-12-1-16-4Z" />
        <path d="M18 16c2 4 2 11 0 16M30 16c-2 4-2 11 0 16M24 15v18" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === 'beans') {
    return (
      <svg
        viewBox="0 0 48 48"
        className="w-10 h-10 text-[#523018]/80 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <ellipse cx="19" cy="24" rx="8" ry="12" transform="rotate(-18 19 24)" />
        <path d="M17 13c2 7 1 15 4 22" strokeLinecap="round" />
        <ellipse cx="32" cy="25" rx="7" ry="10" transform="rotate(20 32 25)" />
        <path d="M33 16c-2 6-1 12-3 18" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 48 48"
      className="w-10 h-10 text-[#523018]/80 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <path d="M13 18h18v12a9 9 0 0 1-18 0V18Z" />
      <path d="M31 20h4a4 4 0 0 1 0 8h-4" />
      <path d="M10 38h24" strokeLinecap="round" />
      <path d="M19 10c0 2.5 2 3.5 2 5.5M25 10c0 2.5 2 3.5 2 5.5" strokeLinecap="round" />
    </svg>
  );
}
