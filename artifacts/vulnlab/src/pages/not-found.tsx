import { Link } from 'wouter';
import { Terminal } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] bg-background grid-bg flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Terminal className="w-5 h-5 text-primary" />
          <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            Error 404
          </span>
        </div>
        <div className="text-6xl font-bold text-primary mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
          404
        </div>
        <div className="text-base text-foreground font-semibold mb-2">Path Not Found</div>
        <div className="text-sm text-muted-foreground mb-6">
          The requested resource does not exist on this server.
        </div>
        <div className="border border-border rounded bg-card p-3 mb-6 text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
          HTTP/1.1 404 Not Found<br />
          Content-Type: text/html<br />
          Server: VulnLab/2.4.1
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded border border-primary/30 bg-primary/10 text-primary text-sm hover:bg-primary/20 transition-colors"
          data-testid="link-home"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}
