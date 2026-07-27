import { Link } from 'wouter';
import { Shield, Terminal, AlertTriangle, ChevronRight, Lock, Eye, Upload, MessageSquare, Search, Zap } from 'lucide-react';

const CHALLENGES = [
  { num: 1, title: 'SQL Injection', path: '/login', type: 'Authentication Bypass', desc: 'Classic SQLi in the login form. Craft a payload to bypass authentication and capture the flag.' },
  { num: 2, title: 'IDOR', path: '/users', type: 'Broken Access Control', desc: 'Enumerate user IDs to access other users\' profiles and secret notes without authorization.' },
  { num: 3, title: 'File Upload', path: '/upload', type: 'Unrestricted Upload', desc: 'Upload arbitrary files including server-side scripts. No extension or MIME type validation.' },
  { num: 4, title: 'Stored XSS', path: '/comments', type: 'Cross-Site Scripting', desc: 'Post malicious JavaScript in the guestbook. Script executes for every visitor who loads the page.' },
  { num: 5, title: 'Reflected XSS', path: '/search', type: 'Cross-Site Scripting', desc: 'Search query is reflected unsanitized in the response HTML. Craft a payload in the URL.' },
  { num: 6, title: 'Command Injection', path: '/admin', type: 'OS Command Injection', desc: 'Admin ping tool passes input directly to the OS. Inject shell commands to read server files.' },
  { num: 7, title: 'Sensitive Exposure', path: '/admin', type: 'Information Disclosure', desc: 'Admin panel exposes plaintext passwords for all users. Reachable only via directory brute force.' },
  { num: 8, title: 'Broken Auth', path: '/admin', type: 'Weak Credentials', desc: 'Admin panel protected by a trivially guessable password. No rate limiting or lockout policy.' },
];

export default function Home() {
  return (
    <div className="min-h-[100dvh] bg-background grid-bg">
      {/* Security Warning Banner */}
      <div className="warning-stripe border-b-2 border-amber-500/60 bg-amber-950/40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-amber-300 font-bold text-sm tracking-wide">
              FOR SECURITY TRAINING ONLY
            </p>
            <p className="text-amber-200/80 text-xs mt-0.5 leading-relaxed">
              This application contains <strong className="text-amber-300">REAL vulnerabilities</strong> — intentionally. 
              Run only in an isolated local environment. <strong className="text-red-400 uppercase">NEVER expose to the internet.</strong>{' '}
              Unauthorized exploitation of live systems is illegal.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded border border-primary/30 bg-primary/10 flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-widest text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>
              VULNLAB
            </h1>
            <p className="text-xs text-muted-foreground tracking-wider" style={{ fontFamily: 'Space Mono, monospace' }}>
              Deliberately Vulnerable Web Application — v2.4.1
            </p>
          </div>
        </div>

        <div className="h-px bg-border mb-8" />

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {/* Description */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground tracking-widest uppercase mb-3" style={{ fontFamily: 'Space Mono, monospace' }}>
                About This Environment
              </h2>
              <p className="text-sm text-foreground/80 leading-relaxed">
                VulnLab is a purpose-built training range for penetration testers and security students. 
                Unlike toy demos, every vulnerability here is implemented authentically — 
                the same patterns found in real production applications.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Lock, label: 'SQL Injection', desc: 'Authentication bypass via unsanitized queries' },
                { icon: Eye, label: 'IDOR', desc: 'Broken object-level access control on user data' },
                { icon: Upload, label: 'File Upload', desc: 'No MIME/extension validation on uploads' },
                { icon: MessageSquare, label: 'Stored XSS', desc: 'Persistent script injection in guestbook' },
                { icon: Search, label: 'Reflected XSS', desc: 'Query parameter reflected in raw HTML' },
                { icon: Zap, label: 'Command Injection', desc: 'OS command execution via ping tool' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-2.5 p-3 rounded border border-border bg-card hover:border-primary/20 transition-colors">
                  <Icon className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-foreground">{label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border border-border rounded bg-card p-4">
              <div className="text-xs text-muted-foreground mb-2 tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                Difficulty Levels
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-14 text-green-400 font-mono">LOW</span>
                  <span className="text-muted-foreground">No protections. Payloads work as-is.</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-14 text-amber-400 font-mono">MEDIUM</span>
                  <span className="text-muted-foreground">Basic blacklist filtering. Requires bypass techniques.</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-14 text-red-400 font-mono">HIGH</span>
                  <span className="text-muted-foreground">Stricter filters. Advanced techniques required.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Login card */}
          <div className="space-y-3">
            <div className="border border-border rounded bg-card p-5">
              <div className="text-xs text-muted-foreground tracking-widest uppercase mb-4" style={{ fontFamily: 'Space Mono, monospace' }}>
                Access Lab
              </div>
              <div className="space-y-2">
                <Link
                  href="/login"
                  className="flex items-center justify-between w-full px-4 py-3 rounded bg-primary/10 border border-primary/30 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
                  data-testid="link-login"
                >
                  <span>Log In</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/register"
                  className="flex items-center justify-between w-full px-4 py-3 rounded bg-muted border border-border text-foreground text-sm font-medium hover:bg-secondary transition-colors"
                  data-testid="link-register"
                >
                  <span>Register</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="mt-4 pt-4 border-t border-border">
                <div className="text-[10px] text-muted-foreground mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Default Credentials
                </div>
                <div className="space-y-1 text-xs" style={{ fontFamily: 'Space Mono, monospace' }}>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">user:</span>
                    <span className="text-primary">admin</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">pass:</span>
                    <span className="text-primary">password</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-red-500/20 rounded bg-red-950/20 p-4">
              <div className="flex items-start gap-2">
                <Terminal className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-red-300/80 leading-relaxed">
                  <span className="text-red-400 font-semibold">Legal Notice: </span>
                  This environment is for authorized training only. Attacking systems without permission violates computer crime laws worldwide.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Challenge table */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground tracking-widest uppercase mb-4" style={{ fontFamily: 'Space Mono, monospace' }}>
            Challenge Index
          </h2>
          <div className="border border-border rounded overflow-hidden">
            <div className="grid grid-cols-12 px-4 py-2 bg-muted border-b border-border text-[10px] text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
              <div className="col-span-1">#</div>
              <div className="col-span-3">Vulnerability</div>
              <div className="col-span-3">Category</div>
              <div className="col-span-5 hidden sm:block">Description</div>
            </div>
            {CHALLENGES.map((ch, i) => (
              <Link
                key={ch.num}
                href={ch.path}
                className={`grid grid-cols-12 px-4 py-3 hover:bg-primary/5 transition-colors border-b border-border last:border-0 group ${i % 2 === 0 ? '' : 'bg-muted/20'}`}
                data-testid={`challenge-row-${ch.num}`}
              >
                <div className="col-span-1 text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                  {String(ch.num).padStart(2, '0')}
                </div>
                <div className="col-span-3 text-xs font-semibold text-primary group-hover:underline">{ch.title}</div>
                <div className="col-span-3 text-xs text-muted-foreground">{ch.type}</div>
                <div className="col-span-5 hidden sm:block text-xs text-muted-foreground">{ch.desc}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
