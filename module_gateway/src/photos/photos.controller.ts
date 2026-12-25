import {
  BadRequestException, Controller, ForbiddenException, Get, NotFoundException, Param, ParseIntPipe, Post, Res, UploadedFile,
  UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomBytes } from 'crypto';
import { Response } from 'express';
import { mkdir, writeFile } from 'fs/promises';
import { join, resolve } from 'path';
import { aLeDroit, Session, SessionGuard, SessionUtilisateur } from 'src/utils/utilisateur';

const TAILLE_MAX = 5 * 1024 * 1024;
const dossier = (boutique: number) => join(resolve(process.env.PHOTOS_DIR || 'photos'), String(boutique));

/** Reconnaît l'image à son contenu : le nom et le type annoncés par le téléphone ne prouvent rien. */
function extension(contenu: Buffer) {
  if (contenu.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (contenu.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (contenu.toString('latin1', 0, 4) === 'RIFF' && contenu.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

/** Photos des produits et de la vitrine, rangées dans un dossier par boutique. */
@Controller('photos')
export class PhotosController {
  @UseGuards(SessionGuard)
  @UseInterceptors(FileInterceptor('photo', { limits: { fileSize: TAILLE_MAX, files: 1 } }))
  @Post()
  async envoyer(@UploadedFile() photo: { buffer: Buffer } | undefined, @Session() session: SessionUtilisateur) {
    const autorise =
      aLeDroit(session, 'produits', 'create') || aLeDroit(session, 'produits', 'update') || aLeDroit(session, 'reglages', 'update');
    if (!autorise) throw new ForbiddenException("Vous n'avez pas la permission d'envoyer une photo");
    const type = photo && extension(photo.buffer);
    if (!type) throw new BadRequestException("Ce fichier n'est pas une photo (JPEG, PNG ou WebP)");

    const { id } = session.boutique;
    const nom = `${randomBytes(16).toString('hex')}.${type}`;
    await mkdir(dossier(id), { recursive: true });
    await writeFile(join(dossier(id), nom), photo.buffer);
    return { url: `/photos/${id}/${nom}` };
  }

  /** Publique : les clients voient les photos des produits. */
  @Get(':boutique/:nom')
  lire(@Param('boutique', ParseIntPipe) boutique: number, @Param('nom') nom: string, @Res() reponse: Response) {
    if (!/^[0-9a-f]{32}\.(jpg|png|webp)$/.test(nom)) throw new NotFoundException('Photo introuvable');
    reponse.setHeader('X-Content-Type-Options', 'nosniff');
    // Le nom change avec chaque photo : le navigateur peut la garder
    reponse.sendFile(nom, { root: dossier(boutique), maxAge: '365d', immutable: true }, (error) => {
      if (error && !reponse.headersSent) reponse.status(404).json({ statusCode: 404, message: 'Photo introuvable' });
    });
  }
}
