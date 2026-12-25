import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHmac, randomInt, timingSafeEqual } from 'crypto';
import { In, Repository } from 'typeorm';
import { BOUTIQUE_PRINCIPALE } from 'src/database/boutiques';
import { CreateBoutiqueDto, DemandeBoutiqueDto, InvitationDto, UpdateBoutiqueDto } from './dto/boutique.dto';
import { Boutiques, StatutBoutique } from './entities/boutique.entity';

const JOURS_INVITATION = 7;
const ESSAIS_MAX = 10;
const DEMANDES_MAX = 50;
const EN_ATTENTE = [StatutBoutique.Demandee, StatutBoutique.Invitee, StatutBoutique.Preparation];

/** « Chez Awa & Filles » devient « chez-awa-filles ». */
const versSlug = (nom: string) =>
  nom.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '');

/** Avec ou sans indicatif, un numéro garde ses 10 derniers chiffres. */
const finTelephone = (telephone: string) => telephone.replace('+', '').slice(-10);

const empreinte = (id: number, code: string) =>
  createHmac('sha256', process.env.SERVICE_API_KEY).update(`invitation:${id}:${code}`).digest('hex');

/** Liste des boutiques et de leurs invitations. */
@Injectable()
export class RegistreService {
  constructor(
    @InjectRepository(Boutiques)
    private readonly repository: Repository<Boutiques>,
  ) {}

  findAll() {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  /** Boutique d'un compte qui se connecte ou envoie une demande */
  async verifierActive(id: number) {
    const boutique = await this.findOne(id);
    if (boutique.statut !== StatutBoutique.Active) throw new UnauthorizedException('Cette boutique est suspendue');
    return boutique;
  }

  async findOne(id: number) {
    const boutique = await this.repository.findOneBy({ id });
    if (!boutique) throw new NotFoundException('Boutique introuvable');
    return boutique;
  }

  /** Boutique ouverte au public ; sans nom, la principale. */
  async ouverte(slug?: string) {
    const boutique = await this.repository.findOneBy({
      statut: StatutBoutique.Active,
      ...(slug ? { slug } : { id: BOUTIQUE_PRINCIPALE }),
    });
    if (!boutique) throw new NotFoundException("Cette boutique n'existe pas ou n'est plus ouverte");
    return boutique;
  }

  /** Demande faite depuis le site, sans compte. Rien ne s'ouvre avant l'accord du super administrateur. */
  async demander({ nom, ...dto }: DemandeBoutiqueDto) {
    const enAttente = await this.repository.countBy({ statut: StatutBoutique.Demandee });
    if (enAttente >= DEMANDES_MAX) throw new ConflictException('Trop de demandes sont en attente. Réessayez plus tard.');
    // Un numéro déjà connu reçoit la même réponse, sans créer de seconde demande : la liste reste privée
    if (await this.parTelephone(dto.telephone)) return;
    const base = versSlug(nom).slice(0, 34) || 'boutique';
    const slug = (await this.repository.existsBy({ slug: base })) || base.length < 2 ? `${base}-${randomInt(1000, 10000)}` : base;
    await this.repository.save(this.repository.create({ ...dto, nom, slug, statut: StatutBoutique.Demandee }));
  }

  /** Enregistre la boutique sans la créer : la personne doit d'abord valider l'invitation. */
  async inscrire({ slug: slugVoulu, ...dto }: CreateBoutiqueDto) {
    const slug = slugVoulu ?? versSlug(dto.nom);
    if (slug.length < 2) throw new BadRequestException("Donnez une adresse de site à cette boutique, par exemple « chez-awa »");
    await this.verifierSlug(slug);
    await this.verifierTelephone(dto.telephone);
    const { id } = await this.repository.save(this.repository.create({ ...dto, slug, statut: StatutBoutique.Invitee }));
    return this.inviter(id);
  }

  /** Accepte une demande, ou renvoie une invitation : le nouveau code remplace l'ancien et n'est montré qu'une fois. */
  async inviter(id: number) {
    const { statut } = await this.findOne(id);
    if (!EN_ATTENTE.includes(statut)) {
      throw new ConflictException('Cette boutique est déjà créée');
    }
    const code = String(randomInt(1e8)).padStart(8, '0');
    const codeExpire = new Date(Date.now() + JOURS_INVITATION * 24 * 3600 * 1000);
    await this.repository.update(id, { statut: StatutBoutique.Invitee, codeEmpreinte: empreinte(id, code), codeExpire, codeEssais: 0 });
    return { ...(await this.findOne(id)), code };
  }

  /** Retrouve l'invitation. Le message est le même pour un numéro inconnu et un code faux. */
  async lireInvitation({ telephone, code }: InvitationDto) {
    const boutique = await this.repository
      .createQueryBuilder('b')
      .addSelect(['b.codeEmpreinte', 'b.codeEssais'])
      .where('b.statut = :statut', { statut: StatutBoutique.Invitee })
      .andWhere("RIGHT(REPLACE(b.telephone, '+', ''), 10) = :fin", { fin: finTelephone(telephone) })
      .andWhere('b.codeExpire > :maintenant AND b.codeEssais < :max', { maintenant: new Date(), max: ESSAIS_MAX })
      .getOne();
    const juste =
      boutique?.codeEmpreinte && timingSafeEqual(Buffer.from(boutique.codeEmpreinte), Buffer.from(empreinte(boutique.id, code)));
    if (!juste) {
      if (boutique) await this.repository.increment({ id: boutique.id }, 'codeEssais', 1);
      throw new BadRequestException('Numéro ou code incorrect, ou invitation expirée. Demandez un nouveau code à la personne qui vous a invité.');
    }
    return boutique;
  }

  /** Réserve l'invitation, pour qu'un double appui ne crée pas la boutique deux fois. */
  async commencer(id: number) {
    const { affected } = await this.repository.update(
      { id, statut: StatutBoutique.Invitee },
      { statut: StatutBoutique.Preparation },
    );
    if (affected !== 1) throw new ConflictException('Votre boutique est déjà en cours de création');
  }

  /** La création a échoué : la même invitation peut resservir. */
  async reprendrePlusTard(id: number) {
    await this.repository.update({ id, statut: StatutBoutique.Preparation }, { statut: StatutBoutique.Invitee });
  }

  async ouvrir(id: number, infos: Pick<Boutiques, 'nom' | 'adresse' | 'responsable'>) {
    await this.repository.update(id, { ...infos, statut: StatutBoutique.Active, codeEmpreinte: null, codeExpire: null });
    return this.findOne(id);
  }

  async update(id: number, dto: UpdateBoutiqueDto) {
    const { statut } = await this.findOne(id);
    const creee = statut === StatutBoutique.Active || statut === StatutBoutique.Suspendue;
    if (dto.statut && !creee) throw new BadRequestException("Cette boutique n'est pas encore créée : la personne doit valider l'invitation");
    if (id === BOUTIQUE_PRINCIPALE && dto.statut === StatutBoutique.Suspendue) {
      throw new BadRequestException('La boutique principale ne peut pas être suspendue');
    }
    if (dto.telephone && creee) throw new BadRequestException('Ce numéro sert déjà à se connecter : il se change dans la boutique');
    if (dto.slug) await this.verifierSlug(dto.slug, id);
    if (dto.telephone) await this.verifierTelephone(dto.telephone, id);
    await this.repository.save({ ...dto, id });
    return this.findOne(id);
  }

  /** Refuse une demande ou retire une invitation. Une boutique créée ne se supprime pas : elle se suspend. */
  async annuler(id: number) {
    const { affected } = await this.repository.delete({ id, statut: In([StatutBoutique.Demandee, StatutBoutique.Invitee]) });
    if (affected !== 1) throw new ConflictException('Cette boutique est déjà créée : vous pouvez la suspendre');
  }

  private async verifierSlug(slug: string, id?: number) {
    const autre = await this.repository.findOneBy({ slug });
    if (autre && autre.id !== id) throw new ConflictException(`L'adresse de site « ${slug} » est déjà prise`);
  }

  /** Un numéro n'ouvre qu'une boutique, sinon la connexion ne saurait pas laquelle choisir. */
  private async verifierTelephone(telephone: string, id?: number) {
    const autre = await this.parTelephone(telephone, id);
    if (autre) throw new ConflictException(`Ce numéro est déjà celui de la boutique « ${autre.nom} »`);
  }

  private async parTelephone(telephone: string, saufId?: number) {
    return (await this.findAll()).find((b) => b.id !== saufId && b.telephone && finTelephone(b.telephone) === finTelephone(telephone));
  }
}
