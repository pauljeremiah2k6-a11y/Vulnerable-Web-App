import { useEffect, useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

interface FlagCaptureProps {
  flag: string;
  onDismiss: () => void;
}

export function FlagCapture({ flag, onDismiss }: FlagCaptureProps) {
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger animation
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(flag).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(onDismiss, 300);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{
        background: 'rgba(0,0,0,0.85)',
        transition: 'opacity 0.3s ease',
        opacity: visible ? 1 : 0,
      }}
      onClick={handleDismiss}
    >
      <div
        className="relative max-w-lg w-full"
        style={{
          transition: 'transform 0.3s ease, opacity 0.3s ease',
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.9) translateY(20px)',
          opacity: visible ? 1 : 0,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Outer glow container */}
        <div className="flag-glow rounded border border-primary/40 bg-card overflow-hidden">
          {/* Header stripe */}
          <div className="bg-primary/10 border-b border-primary/30 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-primary/20 border border-primary/40 flex items-center justify-center text-xl">
                &#x1F6A9;
              </div>
              <div>
                <div className="text-primary font-bold text-lg tracking-wider" style={{ fontFamily: 'Space Mono, monospace' }}>
                  FLAG CAPTURED
                </div>
                <div className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Challenge complete — submit this to your CTF platform
                </div>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-dismiss-flag"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Flag value */}
          <div className="px-6 py-5">
            <div className="text-xs text-muted-foreground mb-2 tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
              Flag Value
            </div>
            <div className="flex items-center gap-2">
              <div
                className="flex-1 bg-background/80 border border-primary/20 rounded px-4 py-3 text-primary text-sm font-bold tracking-wide break-all"
                style={{ fontFamily: 'Space Mono, monospace' }}
                data-testid="text-flag-value"
              >
                {flag}
              </div>
              <button
                onClick={handleCopy}
                className="flex-shrink-0 w-10 h-10 rounded border border-border hover:border-primary/30 bg-muted hover:bg-primary/10 flex items-center justify-center transition-colors"
                data-testid="button-copy-flag"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-primary" />
                ) : (
                  <Copy className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
            </div>
          </div>

          {/* Progress bar animation */}
          <div className="h-0.5 bg-border overflow-hidden">
            <div
              className="h-full bg-primary"
              style={{
                width: '100%',
                animation: 'progress-shrink 8s linear forwards',
              }}
            />
          </div>
        </div>

        <div className="text-center mt-3 text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
          Click anywhere to dismiss
        </div>
      </div>

      <style>{`
        @keyframes progress-shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}
