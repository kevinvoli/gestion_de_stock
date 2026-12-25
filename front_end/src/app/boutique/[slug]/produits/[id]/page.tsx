import FicheProduit from "@/components/boutique/FicheProduit";

export default async function PageProduit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FicheProduit key={id} id={Number(id)} />;
}
