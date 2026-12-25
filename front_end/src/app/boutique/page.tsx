import { redirect } from "next/navigation";
import { appelerApi } from "@/lib/api";

export const dynamic = "force-dynamic";

/** L'adresse courte mène à la boutique principale ; le lien d'une campagne garde son numéro. */
export default async function BoutiquePrincipale({ searchParams }: { searchParams: Promise<{ campagne?: string }> }) {
  const { campagne } = await searchParams;
  const { slug } = await appelerApi<{ slug: string }>("boutique");
  redirect(`/boutique/${slug}${campagne ? `?campagne=${encodeURIComponent(campagne)}` : ""}`);
}
