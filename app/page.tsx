import { ButtonLink } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <ButtonLink href="/admin">Ir al panel</ButtonLink>
    </main>
  );
}
