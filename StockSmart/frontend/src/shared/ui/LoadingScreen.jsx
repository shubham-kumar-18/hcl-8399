export function LoadingScreen({ label = "Loading" }) {
  return (
    <main className="loading-screen">
      <span aria-hidden="true" className="loading-indicator" />
      <p>{label}</p>
    </main>
  );
}
