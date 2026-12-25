const COTE_MAX = 1280;

/** Réduit la photo avant l'envoi : quelques centaines de Ko au lieu de plusieurs Mo sur un forfait mobile. */
export async function reduirePhoto(fichier: File): Promise<Blob> {
  try {
    const image = await createImageBitmap(fichier, { imageOrientation: "from-image" });
    const echelle = Math.min(1, COTE_MAX / Math.max(image.width, image.height));
    const toile = document.createElement("canvas");
    toile.width = Math.round(image.width * echelle);
    toile.height = Math.round(image.height * echelle);
    const dessin = toile.getContext("2d")!;
    // Le JPEG n'a pas de transparence : sans fond, elle deviendrait noire
    dessin.fillStyle = "#fff";
    dessin.fillRect(0, 0, toile.width, toile.height);
    dessin.drawImage(image, 0, 0, toile.width, toile.height);
    image.close();
    const reduite = await new Promise<Blob | null>((fini) => toile.toBlob(fini, "image/jpeg", 0.82));
    return reduite ?? fichier;
  } catch {
    // Format que ce navigateur ne sait pas lire : le serveur dira s'il l'accepte
    return fichier;
  }
}
