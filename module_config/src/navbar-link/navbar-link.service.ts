import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { CreateNavbarLinkDto } from './dto/create-navbar-link.dto';
import { UpdateNavbarLinkDto } from './dto/update-navbar-link.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NavbarLink } from './entities/navbar-link.entity';
import { PanelConfig } from 'src/panel-config/entities/panel-config.entity';

@Injectable()
export class NavbarLinkService {

  constructor(
    @InjectRepository(NavbarLink)
    private readonly navbarLinkRepository: Repository<NavbarLink>,

    @InjectRepository(PanelConfig)
    private readonly panelConfigRepository: Repository<PanelConfig>,
  ){}

  async create(createNavbarLinkDto: CreateNavbarLinkDto) {
    try {
      const exists = await this.panelConfigRepository.findOne({ where: { id: createNavbarLinkDto.panelConfigId } });
      if (!exists) throw new BadRequestException('panel non existante');
      
      const navbarLink = new NavbarLink()
      navbarLink.panelConfig = exists
      navbarLink.icon = createNavbarLinkDto.icon
      navbarLink.label = createNavbarLinkDto.label
      navbarLink.status = createNavbarLinkDto.status
      navbarLink.url = createNavbarLinkDto.url

      const result = this.navbarLinkRepository.create(navbarLink);
      return await this.navbarLinkRepository.save(result);
    } catch (error) {
      console.log(error.code);
      if(error.code =="ER_DUP_ENTRY"){
        throw new HttpException('ce nom existe déjà',HttpStatus.BAD_REQUEST)
      }
      throw error
      
    }
  }

  async findAll() {
    try {
      const ligne = await this.navbarLinkRepository.find({
        relations:{
          panelConfig:true,
        }
      })
      return ligne
    } catch (error) {
      throw new HttpException("echec de la creation de article", HttpStatus.NOT_FOUND)

    }
  }

  async findOne(id: number) {
    try {
      const permission = await this.navbarLinkRepository.findOne({ where: { id }, relations: {panelConfig:true} });
    if (!permission) throw new NotFoundException('Permission introuvable');
    return permission;
      return permission
    } catch (error) {
      throw new NotFoundException(error)
    }
  }

 

  async update(id: number, updateNavbarLinkDto: UpdateNavbarLinkDto) {
    try {
      const categorie = await this.navbarLinkRepository.findOne({
        where:{id:id}
      })
      if(!categorie) throw new NotFoundException('categorie')
      Object.assign(categorie, updateNavbarLinkDto)
      return await this.navbarLinkRepository.save(categorie)
    } catch (error) {
      throw new NotFoundException(error)
    }
  }

  async  remove(id: number) {
    try {
      const categorie = await this.navbarLinkRepository.findOne({
        where: {id}
      });
      if(!categorie) throw new NotFoundException('user' );
  
      await this.navbarLinkRepository.remove(categorie);
      return true
    } catch (error) {
      throw new NotFoundException(error)
    }
  }
}
