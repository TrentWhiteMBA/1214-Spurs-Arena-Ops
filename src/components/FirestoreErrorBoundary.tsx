import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error);
    return { hasError: true, message: raw };
  }

  componentDidCatch(error: unknown) {
    console.error('Spurs Ops Pulse ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyDetail = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed && parsed.error) {
          friendlyDetail = `${parsed.operationType || 'sync'} (${parsed.path || 'board'}): ${parsed.error}`;
        }
      } catch {
        // non-JSON error message
      }

      return (
        <div className="min-h-screen bg-[#040507] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border-2 border-[#EF426F]/70 bg-[#0D1016] p-6 space-y-4 shadow-2xl">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#FDA4AF] block">
              SPURS OPS PULSE &middot; SYNC PROTECTION
            </span>
            <h1 className="text-lg font-black uppercase text-white">
              Cloud Sync Needs Attention
            </h1>
            <p className="text-xs text-[#C4CED4] font-mono break-words bg-black/60 border border-white/10 rounded-xl p-3">
              {friendlyDetail}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-3 rounded-xl bg-[#FFCD00] text-black text-xs font-black uppercase tracking-wider"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
