"use client";

import React from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="min-h-[200px] flex flex-col items-center justify-center border border-black p-8 space-y-4 shadow-[3px_3px_0_#000]">
          <p className="text-lg font-black text-black uppercase tracking-wide">
            Something went wrong
          </p>
          <p className="text-sm text-gray-600 text-center max-w-sm">
            {this.state.error?.message ?? "An unexpected error occurred."}
          </p>
          <button
            className="px-5 py-2 border border-black text-sm font-semibold hover:bg-black hover:text-white transition-colors"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
