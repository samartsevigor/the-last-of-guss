import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppGateway } from '../app.gateway';
import { UserRole } from '@prisma/client';

@Injectable()
export class TapsService {
  constructor(
    private prisma: PrismaService,
    private gateway: AppGateway,
  ) {}

  async tap(userId: string, roundId: string) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }

      const round = await tx.round.findUnique({
        where: { id: roundId },
      });

      if (!round) {
        throw new BadRequestException('Round not found');
      }

      const now = new Date();
      if (now < round.startDate || now > round.endDate) {
        throw new BadRequestException('Round is not active');
      }

      await tx.tap.create({
        data: {
          userId,
          roundId,
        },
      });

      const userTaps = await tx.tap.count({
        where: {
          userId,
          roundId,
        },
      });

      if (user.role === UserRole.NIKITA) {
        return {
          success: true,
          taps: 0,
          score: 0,
        };
      }

      let score = 0;
      for (let i = 1; i <= userTaps; i++) {
        if (i % 11 === 0) {
          score += 10;
        } else {
          score += 1;
        }
      }

      const result = {
        success: true,
        taps: userTaps,
        score,
        userId,
      };

      this.gateway.emitRoundUpdate(roundId, result);
      this.gateway.emitRoundListUpdate();

      return result;
    }, {
      isolationLevel: 'Serializable',
      timeout: 10000,
    });
  }

  async getUserStats(userId: string, roundId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const taps = await this.prisma.tap.count({
      where: {
        userId,
        roundId,
      },
    });

    if (user.role === UserRole.NIKITA) {
      return {
        taps: 0,
        score: 0,
      };
    }

    let score = 0;
    for (let i = 1; i <= taps; i++) {
      if (i % 11 === 0) {
        score += 10;
      } else {
        score += 1;
      }
    }

    return {
      taps,
      score,
    };
  }
}

