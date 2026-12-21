export default function BookLoading() {
  return (
    <main className="reader-page min-h-screen bg-background text-foreground" aria-busy="true">
      <div className="reader-loading-shell">
        <div className="reader-loading-mark" aria-hidden="true">۞</div>
        <p className="eyebrow">PREPARING YOUR READING</p>
        <h1>Opening the book…</h1>
        <div className="reader-loading-line" />
        <div className="reader-loading-line reader-loading-line-short" />
      </div>
    </main>
  );
}
