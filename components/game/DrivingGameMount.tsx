"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { GameChrome } from "@/components/game/GameChrome";
import type { GameQuestion } from "@/lib/game/types";

const DrivingPhaserGame = dynamic(() => import("./DrivingPhaserGame"), {
  ssr: false,
  loading: () => (
    <div className="game-shell game-shell--loading">
      <GameChrome />
      <p className="game-fallback-message">Cargando ruta...</p>
    </div>
  ),
});

type DrivingGameMountProps = {
  questions: GameQuestion[];
};

export function DrivingGameMount({ questions }: DrivingGameMountProps) {
  if (questions.length === 0) {
    return (
      <main className="game-page">
        <div className="game-shell">
          <GameChrome />
          <div className="game-fallback">
            <p>No hay preguntas disponibles para jugar.</p>
            <p className="text-muted-foreground">
              Prueba con{" "}
              <Link href="/practice" className="font-semibold underline">
                Practicar preguntas
              </Link>{" "}
              o{" "}
              <Link href="/test" className="font-semibold underline">
                Simulacro
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="game-page">
      <DrivingPhaserGame questions={questions} />
    </main>
  );
}
