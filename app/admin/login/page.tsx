import type { Metadata } from "next";
import { FormEntrar } from "@/components/admin/entrar";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Entrar al panel", robots: { index: false, follow: false } };

export default function Login() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f4f7fa] px-5 py-10">
      <div className="w-full max-w-[380px]">
        <span className="text-[30px] text-navy"><Logo sub={false} /></span>
        <h1 className="font-display mt-8 text-[1.7rem]">Panel de ADN</h1>
        <FormEntrar />
      </div>
    </main>
  );
}
