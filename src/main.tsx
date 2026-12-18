import { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("SAMIA'S CLOSET runtime recovery:", error, info);
  }

  handleResetCache = () => {
    try {
      const keys = Object.keys(window.localStorage).filter((k) => k.startsWith('sc_'));
      keys.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // Ignore storage access errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#111111] text-[#F4F3EE] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#18181B] border border-[#F4F3EE]/15 p-8 space-y-5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
              SAMIA&apos;S CLOSET · Rajnagar, Moulvibazar
            </p>
            <h1 className="font-serif text-3xl text-[#F4F3EE]">
              Something interrupted this view
            </h1>
            <p className="text-xs text-[#B3B4AE] leading-relaxed">
              Reload the storefront or clear cached browser state if an older saved setting conflicted.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em]"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleResetCache}
                className="border border-[#F4F3EE]/25 hover:border-[#6BB0A1] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em]"
              >
                Reset Local Cache
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
