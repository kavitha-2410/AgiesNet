import {useState} from 'react';
import {Shield} from 'lucide-react';

interface IllustrationFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  fallbackLabel?: string;
  className?: string;
  imgClassName?: string;
  vignette?: boolean;
}

export default function IllustrationFrame({
  src,
  alt,
  aspectClass = 'aspect-video',
  fallbackLabel = 'Security Architecture Visual',
  className = '',
  imgClassName = '',
  vignette = true,
}: IllustrationFrameProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border hairline-divider bg-[#060b18] ${aspectClass} ${className}`}
    >
      {!hasError ? (
        <>
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`h-full w-full object-cover object-center ${imgClassName}`}
          />
          {vignette && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/60 via-transparent to-[#050914]/15"
            />
          )}
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0b1530] via-[#091024] to-[#130f2b] p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/10 text-indigo-300">
            <Shield className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-slate-200">{fallbackLabel}</p>
        </div>
      )}
    </div>
  );
}
