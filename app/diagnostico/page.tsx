import type { Metadata } from "next";
import { DiagnosticoWizard } from "@/components/diagnostico-wizard";

export const metadata: Metadata = {
  title: "Diagnóstico de tu inmobiliaria",
  description: "Nueve preguntas sobre captación, seguimiento y equipo. Al final ves el ADN de tu oficina y coordinamos una videollamada para repasarlo.",
  alternates: { canonical: "/diagnostico" },
};

/** El botón «Pedí tu diagnóstico» lleva directo al formulario: una pregunta por pantalla y un ADN que se arma como progreso. */
export default function DiagnosticoPage() {
  return <DiagnosticoWizard />;
}
