import { Component, type ReactNode } from "react";

/** Catches a crash anywhere below it, so a learner never sees a blank page. */
export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="page prose">
        <h1>This page stopped working</h1>
        <p>The fault is in the site, not in anything you did.</p>
        <button type="button" className="action" onClick={() => window.location.reload()}>
          Load the page again
        </button>
      </main>
    );
  }
}
