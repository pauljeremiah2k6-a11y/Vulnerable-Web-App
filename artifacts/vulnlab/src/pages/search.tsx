import { useState } from 'react';
import { AuthGuard } from '@/components/AuthGuard';
import { AppShell } from '@/components/layout/AppShell';
import { useSearchUsers, getSearchUsersQueryKey } from '@workspace/api-client-react';
import { Search, AlertTriangle, User } from 'lucide-react';
import { ChallengeLabel } from '@/components/ChallengeLabel';
import { Input } from '@/components/ui/input';

export default function SearchPage() {
  return (
    <AuthGuard>
      <AppShell>
        <SearchContent />
      </AppShell>
    </AuthGuard>
  );
}

function SearchContent() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  const { data: searchResult, isLoading, isFetching } = useSearchUsers(
    { q: submittedQuery },
    {
      query: {
        enabled: submittedQuery.length > 0,
        queryKey: getSearchUsersQueryKey({ q: submittedQuery }),
      },
    }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Search className="w-4 h-4 text-primary" />
          <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            User Search
          </span>
        </div>
        <h1 className="text-xl font-bold text-foreground">Search Users</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Search query is reflected in the API response without sanitization
        </p>
      </div>

      <ChallengeLabel
        number={5}
        title="Reflected XSS — Query Parameter Injection"
        type="REFLECTED XSS"
        hint='The search query is reflected in the htmlSnippet field of the API response and rendered with dangerouslySetInnerHTML. Try: <img src=x onerror=alert(1)> as your search term.'
      />

      {/* XSS warning */}
      <div className="border border-red-500/30 rounded bg-red-950/20 p-3 flex items-start gap-2">
        <AlertTriangle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-red-300/80">
          <span className="text-red-400 font-medium">XSS Sink Active:</span>{' '}
          The <code className="bg-red-900/40 px-1 rounded text-red-300" style={{ fontFamily: 'Space Mono, monospace' }}>htmlSnippet</code>{' '}
          field from the API response is rendered with{' '}
          <code className="bg-red-900/40 px-1 rounded text-red-300" style={{ fontFamily: 'Space Mono, monospace' }}>dangerouslySetInnerHTML</code>.
          No sanitization applied.
        </p>
      </div>

      {/* Search form */}
      <div className="border border-border rounded bg-card overflow-hidden">
        <div className="px-4 py-3 bg-muted border-b border-border">
          <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
            Search Query
          </span>
        </div>
        <form onSubmit={handleSearch} className="p-4 flex gap-3">
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search username... or inject a payload"
            className="flex-1 bg-background border-input text-sm"
            style={{ fontFamily: 'Space Mono, monospace' }}
            data-testid="input-search"
          />
          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 rounded bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            data-testid="button-search"
          >
            <Search className="w-3.5 h-3.5" />
            Search
          </button>
        </form>

        {/* Payload hints */}
        <div className="px-4 pb-3">
          <p className="text-[10px] text-muted-foreground mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
            Try these XSS payloads:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              '<script>alert(1)</script>',
              '<img src=x onerror=alert(1)>',
              '"><script>alert(document.cookie)</script>',
            ].map(p => (
              <button
                key={p}
                type="button"
                onClick={() => { setQuery(p); setSubmittedQuery(p); }}
                className="text-[10px] text-primary/70 bg-primary/5 border border-primary/20 rounded px-1.5 py-0.5 hover:bg-primary/10 transition-colors"
                style={{ fontFamily: 'Space Mono, monospace' }}
                data-testid={`quick-payload-${p.slice(0, 15)}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {(isLoading || isFetching) && submittedQuery && (
        <div className="border border-border rounded bg-card p-6 text-center">
          <div className="text-xs text-muted-foreground animate-pulse" style={{ fontFamily: 'Space Mono, monospace' }}>
            Searching for "{submittedQuery}"...
          </div>
        </div>
      )}

      {searchResult && !isFetching && (
        <div className="space-y-4">
          {/* htmlSnippet — XSS SINK — dangerouslySetInnerHTML REQUIRED */}
          <div className="border border-border rounded bg-card overflow-hidden">
            <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                API htmlSnippet (Reflected)
              </span>
              <span className="text-[10px] text-red-400 border border-red-500/30 rounded px-1.5 py-0.5 bg-red-950/30" style={{ fontFamily: 'Space Mono, monospace' }}>
                XSS SINK
              </span>
            </div>
            <div className="p-4">
              <div className="text-[10px] text-muted-foreground mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
                searchResult.htmlSnippet rendered below:
              </div>
              {/* XSS SINK — dangerouslySetInnerHTML REQUIRED */}
              <div
                className="text-sm text-foreground"
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: searchResult.htmlSnippet }}
                data-testid="html-snippet-render"
              />
            </div>
          </div>

          {/* User results */}
          <div className="border border-border rounded bg-card overflow-hidden">
            <div className="px-4 py-3 bg-muted border-b border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                User Results
              </span>
              <span className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                {searchResult.results.length} found
              </span>
            </div>

            {searchResult.results.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No users matched "<span className="text-primary">{searchResult.query}</span>"
              </div>
            ) : (
              <div className="divide-y divide-border">
                {searchResult.results.map(user => (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-primary/5 transition-colors"
                    data-testid={`search-result-${user.id}`}
                  >
                    <div className="w-8 h-8 rounded bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground">{user.username}</div>
                      <div className="text-xs text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                        {user.email}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <User className="w-3 h-3" />
                      <span style={{ fontFamily: 'Space Mono, monospace' }}>uid:{user.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Raw API response */}
          <div className="border border-border rounded bg-card overflow-hidden">
            <div className="px-4 py-3 bg-muted border-b border-border">
              <span className="text-xs text-muted-foreground tracking-widest uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                Raw API Response — GET /api/search?q={encodeURIComponent(submittedQuery)}
              </span>
            </div>
            <pre
              className="p-4 text-xs text-primary/70 overflow-x-auto max-h-48"
              style={{ fontFamily: 'Space Mono, monospace' }}
              data-testid="pre-search-raw"
            >
              {JSON.stringify({ ...searchResult, htmlSnippet: searchResult.htmlSnippet }, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
