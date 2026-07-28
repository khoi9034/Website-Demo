export default function DemoLoading() {
  return (
    <main className="demo-loading" aria-busy="true" aria-label="Loading demo">
      <span className="sr-only">Loading restaurant demo…</span>
      <div className="demo-loading__bar" />
      <div className="demo-loading__hero" />
      <div className="demo-loading__content">
        <div />
        <div />
        <div />
      </div>
    </main>
  );
}
