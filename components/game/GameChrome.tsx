import Link from "next/link";

export function GameChrome() {
  return (
    <header className="game-chrome">
      <Link href="/" className="game-exit-link">
        ← Salir
      </Link>
    </header>
  );
}
