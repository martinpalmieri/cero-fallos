import type { Metadata } from "next";
import { MistakesClient } from "@/components/MistakesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Repaso de fallos",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MistakesPage() {
  return <MistakesClient />;
}
