import ChercherCommande from "@/components/boutique/ChercherCommande";
import Fil from "@/components/boutique/Fil";
import Icone from "@/components/boutique/Icone";

export default function PageChercherCommande() {
  return (
    <>
      <Fil page="Ma commande" />
      <div className="b-vide">
        <span className="b-pastille">
          <Icone nom="colis" />
        </span>
        <h1>Où en est votre commande ?</h1>
        <p>Collez le code ou le lien reçu en commandant.</p>
        <ChercherCommande />
      </div>
    </>
  );
}
