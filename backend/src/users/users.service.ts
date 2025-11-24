import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOrCreate(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
    });

    if (user) {
      return user;
    }

    let role: UserRole = UserRole.SURVIVOR;
    if (username.toLowerCase() === 'admin') {
      role = UserRole.ADMIN;
    } else if (username.toLowerCase() === 'никита' || username.toLowerCase() === 'nikita') {
      role = UserRole.NIKITA;
    }

    return this.prisma.user.create({
      data: {
        username,
        role,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }
}

