import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

type ErrorBoundaryState = { hasError: boolean; message: string };

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Erro inesperado' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Guitar Coach error boundary', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="error-page" role="alert">
        <div className="card">
          <h1>Algo deu errado</h1>
          <p>A interface encontrou um erro inesperado. Seus dados locais não foram apagados.</p>
          <p className="muted">{this.state.message}</p>
          <div className="button-row">
            <button type="button" className="btn primary" onClick={() => this.setState({ hasError: false, message: '' })}>Tentar novamente</button>
            <button type="button" className="btn" onClick={() => window.location.reload()}>Recarregar página</button>
          </div>
        </div>
      </main>
    );
  }
}
