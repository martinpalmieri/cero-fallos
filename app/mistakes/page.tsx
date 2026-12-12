import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import type { Metadata } from "next";
import { MistakesClient } from "@/components/MistakesClient";

export const dynamic = "force-dynamic";

const title = "Repaso de fallos";

export const metadata: Metadata = {
  title,
  ...buildShareMetadata({
    title,
    description: "Vuelve a practicar las preguntas que has fallado en los tests del permiso B.",
    path: "/mistakes",
  }),
  robots: {
    index: false,
    follow: false,
  },
};

export default function MistakesPage() {
  return <MistakesClient />;
}
