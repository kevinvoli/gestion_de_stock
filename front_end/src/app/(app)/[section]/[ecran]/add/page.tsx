import { notFound } from "next/navigation";
import Ajout from "@/components/crud/Ajout";
import { ECRANS } from "@/lib/ecrans";

export default async function PageAjout({ params }: { params: Promise<{ section: string; ecran: string }> }) {
  const { section, ecran } = await params;
  const cle = `${section}/${ecran}`;
  if (!Object.hasOwn(ECRANS, cle) || !ECRANS[cle].champs) notFound();
  return <Ajout cle={cle} />;
}
