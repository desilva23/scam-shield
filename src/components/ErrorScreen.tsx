"use client";

export interface ErrorScreenProps {
  reset: () => void;
}

/** Shown instead of the page when rendering fails. */
export function ErrorScreen({ reset }: Readonly<ErrorScreenProps>) {
  return (
    <main id="main" className="error-screen" tabIndex={-1}>
      <h1>Something went wrong on this page.</h1>
      <p>Nothing you pasted was saved. Try again, and if it keeps happening, reload the page.</p>
      <button type="button" className="button primary" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
