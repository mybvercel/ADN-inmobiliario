import type { Metadata } from "next";
import { SiteFooter } from "@/components/brand";
import { PageHero } from "@/components/page-hero";
import { Dato } from "@/components/ui";

export const metadata: Metadata = { title: "Privacidad" };

export default function Privacidad() {
  return (
    <>
      <PageHero chars={14} lines={["Cómo cuidamos", <span key="b" className="text-sky">tus datos.</span>]} />
      <main className="mx-auto max-w-2xl space-y-5 px-5 py-20 text-[17px] leading-relaxed">
        <p>Usamos tu nombre, email y WhatsApp solo para responder tu consulta, enviarte el recurso que pediste y, si te suscribiste, el mail semanal. No vendemos ni compartimos tus datos.</p>
        <p>Podés pedir que los borremos escribiéndonos por WhatsApp o por mail.</p>
        <p>Ley 25.326 de Protección de Datos Personales. <Dato>razón social, CUIT y responsable de la base de datos</Dato></p>
      </main>
      <SiteFooter />
    </>
  );
}
