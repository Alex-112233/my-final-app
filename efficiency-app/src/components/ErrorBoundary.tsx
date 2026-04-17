import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  // Explicitly defining props and state to satisfy linter
  declare props: Props;
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-surface">
          <h2 className="text-2xl font-black text-on-surface mb-2">抱歉，程序出了点小问题</h2>
          <p className="text-on-surface-variant mb-6">我们正在努力修复。请尝试刷新页面。</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-primary text-on-primary rounded-full font-bold"
          >
            重试
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
