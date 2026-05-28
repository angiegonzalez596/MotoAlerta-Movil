import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import {
  USERS_REPOSITORY,
  UsersRepository
} from '../../users/domain/user.repository';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: UsersRepository
  ) {}

  async register(dto: RegisterDto): Promise<{ accessToken: string }> {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.usersRepository.findByEmail(email);
    if (existing) {
      throw new BadRequestException('El correo ya está registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.usersRepository.create({
      email,
      fullName: dto.fullName.trim(),
      phone: dto.phone?.trim() ?? null,
      passwordHash,
      role: 'USER'
    });

    return this.signAccessToken(user.id, user.email, user.role);
  }

  async login(dto: LoginDto): Promise<{ accessToken: string }> {
    const email = dto.email.trim().toLowerCase();

    const user = await this.usersRepository.findByEmail(email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const validPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!validPassword) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    return this.signAccessToken(user.id, user.email, user.role);
  }

  private async signAccessToken(
    userId: string,
    email: string,
    role: 'USER' | 'ADMIN'
  ): Promise<{ accessToken: string }> {
    const expiresIn = (process.env.JWT_EXPIRES_IN ?? '15m') as any;
    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, role },
      { expiresIn }
    );

    return { accessToken };
  }
}