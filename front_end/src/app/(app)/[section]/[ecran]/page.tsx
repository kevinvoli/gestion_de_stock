import { notFound } from "next/navigation";
import Liste from "@/components/crud/Liste";
import { ECRANS } from "@/lib/ecrans";

export default async function PageListe({ params }: { params: Promise<{ section: string; ecran: string }> }) {
  const { section, ecran } = await params;
  const cle = `${section}/${ecran}`;
  if (!Object.hasOwn(ECRANS, cle)) notFound();
  return <Liste cle={cle} />;
}
