import Suivi from "@/components/boutique/Suivi";

export default async function PageSuivi({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <Suivi code={code} />;
}
