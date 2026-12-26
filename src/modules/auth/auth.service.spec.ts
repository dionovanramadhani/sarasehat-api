import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockFindFirst = jest.fn();
  const mockSignAsync = jest.fn();

  const prisma = { user: { findFirst: mockFindFirst } } as unknown as PrismaService;
  const jwtService = { signAsync: mockSignAsync } as unknown as JwtService;
  const service = new AuthService(prisma, jwtService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('logs in valid active user and returns accessToken + sanitized user', async () => {
    const hash = await bcrypt.hash('MochKahfi2', 4);
    mockFindFirst.mockResolvedValue({
      id: 'user-1',
      username: 'sarasehat-admin',
      email: 'admin@sarasehat.com',
      fullName: 'Sarasehat Admin',
      passwordHash: hash,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    });
    mockSignAsync.mockResolvedValue('signed-jwt-token');

    const result = await service.login({ username: 'sarasehat-admin', password: 'MochKahfi2' });

    expect(result).toEqual({
      accessToken: 'signed-jwt-token',
      user: {
        id: 'user-1',
        username: 'sarasehat-admin',
        email: 'admin@sarasehat.com',
        fullName: 'Sarasehat Admin',
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      },
    });
  });

  it('throws UnauthorizedException for wrong password', async () => {
    const hash = await bcrypt.hash('MochKahfi2', 4);
    mockFindFirst.mockResolvedValue({
      id: 'user-1',
      username: 'sarasehat-admin',
      passwordHash: hash,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    });

    await expect(
      service.login({ username: 'sarasehat-admin', password: 'wrong-password' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException for inactive user', async () => {
    const hash = await bcrypt.hash('MochKahfi2', 4);
    mockFindFirst.mockResolvedValue({
      id: 'user-1',
      username: 'sarasehat-admin',
      passwordHash: hash,
      role: UserRole.SUPER_ADMIN,
      isActive: false,
    });

    await expect(
      service.login({ username: 'sarasehat-admin', password: 'MochKahfi2' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
