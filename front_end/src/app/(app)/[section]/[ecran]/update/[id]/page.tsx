import { notFound } from "next/navigation";
import Modification from "@/components/crud/Modification";
import { ECRANS } from "@/lib/ecrans";

type Props = { params: Promise<{ section: string; ecran: string; id: string }> };

export default async function PageModification({ params }: Props) {
  const { section, ecran, id } = await params;
  const cle = `${section}/${ecran}`;
  if (!Object.hasOwn(ECRANS, cle) || !ECRANS[cle].champs || !/^\d+$/.test(id)) notFound();
  return <Modification cle={cle} id={id} />;
}
