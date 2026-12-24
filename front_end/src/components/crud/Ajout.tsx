import Page from "@/components/ui/Page";
import { ECRANS } from "@/lib/ecrans";
import Formulaire from "./Formulaire";
import FormulaireCommande from "./FormulaireCommande";

export default function Ajout({ cle }: { cle: string }) {
  const { titre, creation } = ECRANS[cle];
  return (
    <Page titre={titre} sousTitre={creation?.bouton ?? "Ajouter"} parent={{ titre, href: `/${cle}` }}>
      {cle === "commandes/commandes" ? <FormulaireCommande /> : <Formulaire cle={cle} />}
    </Page>
  );
}
