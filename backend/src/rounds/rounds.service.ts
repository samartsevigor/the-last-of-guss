import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';
import { CreateRoundDto } from './dto/create-round.dto';

@Injectable()
export class RoundsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admin can create rounds');
    }

    const roundDuration = parseInt(process.env.ROUND_DURATION || '60') * 60 * 1000;
    const cooldownDuration = parseInt(process.env.COOLDOWN_DURATION || '30') * 1000;

    const now = new Date();
    const startDate = new Date(now.getTime() + cooldownDuration);
    const endDate = new Date(startDate.getTime() + roundDuration);

    return this.prisma.round.create({
      data: {
        startDate,
        endDate,
      },
    });
  }

  async findAll() {
    const rounds = await this.prisma.round.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        taps: {
          include: {
            user: true,
          },
        },
      },
    });

    return rounds.map((round) => this.formatRound(round));
  }

  async findOne(id: string) {
    const round = await this.prisma.round.findUnique({
      where: { id },
      include: {
        taps: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!round) {
      throw new BadRequestException('Round not found');
    }

    return this.formatRound(round);
  }

  async getActiveRound() {
    const now = new Date();
    const round = await this.prisma.round.findFirst({
      where: {
        startDate: { lte: now },
        endDate: { gte: now },
      },
      include: {
        taps: {
          include: {
            user: true,
          },
        },
      },
    });

    return round ? this.formatRound(round) : null;
  }

  private formatRound(round: any) {
    const now = new Date();
    let status: 'cooldown' | 'active' | 'finished';

    if (now < round.startDate) {
      status = 'cooldown';
    } else if (now >= round.startDate && now <= round.endDate) {
      status = 'active';
    } else {
      status = 'finished';
    }

    const userStats = new Map<string, { taps: number; score: number; username: string; role: string }>();

    round.taps.forEach((tap: any) => {
      const userId = tap.userId;
      const user = tap.user;

      if (!userStats.has(userId)) {
        userStats.set(userId, {
          taps: 0,
          score: 0,
          username: user.username,
          role: user.role,
        });
      }

      const stats = userStats.get(userId)!;
      stats.taps += 1;
    });

    userStats.forEach((stats) => {
      if (stats.role !== 'NIKITA') {
        for (let i = 1; i <= stats.taps; i++) {
          if (i % 11 === 0) {
            stats.score += 10;
          } else {
            stats.score += 1;
          }
        }
      }
    });

    const totalScore = Array.from(userStats.values()).reduce(
      (sum, stats) => sum + stats.score,
      0,
    );

    const sortedStats = Array.from(userStats.values()).sort((a, b) => b.score - a.score);
    const winner = sortedStats.length > 0 ? sortedStats[0] : null;

    return {
      id: round.id,
      startDate: round.startDate,
      endDate: round.endDate,
      createdAt: round.createdAt,
      status,
      totalScore,
      winner: winner ? { username: winner.username, score: winner.score } : null,
      userStats: Array.from(userStats.entries()).map(([userId, stats]) => ({
        userId,
        taps: stats.taps,
        score: stats.score,
        username: stats.username,
      })),
    };
  }
}

