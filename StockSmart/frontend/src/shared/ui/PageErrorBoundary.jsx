import { Component } from "react";

export class PageErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("A page failed to render.", error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        <section className="panel page-error" role="alert">
          <h1>This page could not be displayed.</h1>
          <p>{this.state.error.message}</p>
          <button
            className="button button-secondary"
            onClick={() => window.location.reload()}
            type="button"
          >
            Reload page
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
