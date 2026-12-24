import { Test, TestingModule } from '@nestjs/testing';
import { NavbarLinkController } from './navbar-link.controller';
import { NavbarLinkService } from './navbar-link.service';

describe('NavbarLinkController', () => {
  let controller: NavbarLinkController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NavbarLinkController],
      providers: [NavbarLinkService],
    }).compile();

    controller = module.get<NavbarLinkController>(NavbarLinkController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
