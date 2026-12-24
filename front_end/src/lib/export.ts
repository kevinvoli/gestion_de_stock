/** Les espaces insécables des nombres français ne passent ni dans Excel ni dans les polices du PDF. */
const nettoyer = (texte: string) => texte.replace(/[\u00a0\u202f]/g, " ");

const nomFichier = (titre: string, extension: string) =>
  `${titre.toLowerCase().replaceAll(" ", "-")}-${new Date().toLocaleDateString("sv-SE")}.${extension}`;

function celluleCsv(texte: string) {
  let valeur = nettoyer(texte);
  if (/^-?\d[\d ]*(,\d+)?$/.test(valeur)) valeur = valeur.replaceAll(" ", "");
  // Une cellule qui commence ainsi serait exécutée comme une formule par Excel
  else if (/^[=+\-@\t\r]/.test(valeur)) valeur = `'${valeur}`;
  return /[";\r\n]/.test(valeur) ? `"${valeur.replaceAll('"', '""')}"` : valeur;
}

/** Fichier CSV qu'Excel ouvre directement en français (UTF-8 avec BOM, points-virgules). */
export function exporterCsv(titre: string, colonnes: string[], lignes: string[][]) {
  const contenu = [colonnes, ...lignes].map((ligne) => ligne.map(celluleCsv).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", contenu], { type: "text/csv;charset=utf-8" }));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nomFichier(titre, "csv");
  lien.click();
  URL.revokeObjectURL(url);
}

export async function exporterPdf(titre: string, colonnes: string[], lignes: string[][]) {
  // Chargé seulement au premier export
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const pdf = new jsPDF({ orientation: colonnes.length > 5 ? "landscape" : "portrait" });
  pdf.setFontSize(14);
  pdf.text(titre, 14, 15);
  pdf.setFontSize(9);
  pdf.text(`Le ${nettoyer(new Date().toLocaleString("fr-FR"))}, ${lignes.length} ligne(s)`, 14, 21);
  autoTable(pdf, { startY: 25, head: [colonnes], body: lignes.map((ligne) => ligne.map(nettoyer)), styles: { fontSize: 8 } });
  pdf.save(nomFichier(titre, "pdf"));
}
