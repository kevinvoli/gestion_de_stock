import { notFound } from "next/navigation";
import Fiche from "@/components/crud/Fiche";
import { ECRANS } from "@/lib/ecrans";

type Props = { params: Promise<{ section: string; ecran: string; id: string }> };

export default async function PageFiche({ params }: Props) {
  const { section, ecran, id } = await params;
  const cle = `${section}/${ecran}`;
  if (!Object.hasOwn(ECRANS, cle) || ECRANS[cle].sansFiche || !/^\d+$/.test(id)) notFound();
  return <Fiche cle={cle} id={id} />;
}
