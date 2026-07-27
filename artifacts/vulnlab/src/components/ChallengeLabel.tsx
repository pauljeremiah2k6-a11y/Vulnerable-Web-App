import { Shield, AlertTriangle } from 'lucide-react';

interface ChallengeLabelProps {
  number: number;
  title: string;
  type: string;
  hint?: string;
  difficulty?: string;
}

export function ChallengeLabel({ number, title, type, hint, difficulty }: ChallengeLabelProps) {
  return (
    <div className="border border-amber-500/30 rounded bg-amber-500/5 p-4 mb-6">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-8 h-8 rounded border border-amber-500/40 bg-amber-500/10 flex items-center justify-center">
          <Shield className="w-4 h-4 text-amber-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-[10px] text-amber-400 tracking-widest border border-amber-500/30 rounded px-1.5 py-0.5 bg-amber-500/10"
              style={{ fontFamily: 'Space Mono, monospace' }}
            >
              CHALLENGE {number}
            </span>
            <span
              className="text-[10px] text-primary tracking-wider border border-primary/30 rounded px-1.5 py-0.5 bg-primary/10"
              style={{ fontFamily: 'Space Mono, monospace' }}
            >
              {type}
            </span>
            {difficulty && (
              <span
                className={`text-[10px] tracking-wider border rounded px-1.5 py-0.5 capitalize ${
                  difficulty === 'low'
                    ? 'text-green-400 border-green-500/30 bg-green-500/10'
                    : difficulty === 'medium'
                    ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                    : 'text-red-400 border-red-500/30 bg-red-500/10'
                }`}
                style={{ fontFamily: 'Space Mono, monospace' }}
              >
                {difficulty.toUpperCase()}
              </span>
            )}
          </div>
          <div className="text-sm font-semibold text-foreground mt-1">{title}</div>
          {hint && (
            <div className="flex items-start gap-1.5 mt-2">
              <AlertTriangle className="w-3 h-3 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">{hint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
