export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="mx-auto w-full max-w-7xl px-6 py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} Prime Storage. All rights reserved.
      </div>
    </footer>
  );
}