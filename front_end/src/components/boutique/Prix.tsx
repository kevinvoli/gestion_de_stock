import { formaterMontant } from "@/lib/magasin";

export default function Prix({ prix, ancienPrix }: { prix: number; ancienPrix: number | null }) {
  return (
    <span className="b-prix">
      <strong>{formaterMontant(prix)}</strong>
      {ancienPrix && (
        <s>
          <span className="sr-only">au lieu de </span>
          {formaterMontant(ancienPrix)}
        </s>
      )}
    </span>
  );
}
