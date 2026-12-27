import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'Something went wrong while syncing the exam room.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error && typeof parsed.error === 'string') {
          friendlyMessage = parsed.error.includes('Quota exceeded')
            ? 'Daily database quota exceeded. Quota resets at midnight Pacific time.'
            : parsed.error.includes('insufficient permissions')
              ? 'Permission denied while accessing the exam room. Double-check the room code and reload the page.'
              : parsed.error;
        }
      } catch {
        friendlyMessage = this.state.errorMessage || friendlyMessage;
      }

      return (
        <div className="min-h-dvh flex items-center justify-center bg-neutral-100 px-4">
          <div className="w-full max-w-md win-surface p-6 text-center">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-[6px] border border-black bg-white text-black">
              <AlertTriangle className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h1 className="text-lg font-semibold text-black">Unable to continue</h1>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{friendlyMessage}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex items-center justify-center gap-2 min-h-[42px] px-5 win-control bg-black text-white text-sm font-medium hover:bg-neutral-800 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
