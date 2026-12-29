import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0B] text-[#F4F1EA] flex items-center justify-center px-6">
          <div className="max-w-lg w-full border border-white/15 bg-[#131316] p-8 rounded-lg">
            <p className="text-xs font-mono-tabular text-[#DC141C] mb-2">
              Studio Workspace Recovery
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#A19E95] leading-relaxed mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#DC141C] hover:bg-[#B81016] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              Reload workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
