export default function Loading() {
  return (
    <main className="in sec animate-pulse" aria-busy="true" aria-label="Loading">
      <div
        className="h-14 w-3/4 mb-4"
        style={{ background: "var(--g2)", borderRadius: 6 }}
      />
      <div
        className="h-6 w-1/2 mb-8"
        style={{ background: "var(--g2)", borderRadius: 6 }}
      />
      <div
        className="h-72 w-full"
        style={{ background: "var(--b)", opacity: 0.15, borderRadius: 12 }}
      />
    </main>
  );
}
