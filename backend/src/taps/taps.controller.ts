import { Controller, Post, Get, Body, Query, BadRequestException } from '@nestjs/common';
import { TapsService } from './taps.service';

@Controller('taps')
export class TapsController {
  constructor(private readonly tapsService: TapsService) {}

  @Post()
  async tap(@Body('userId') userId: string, @Body('roundId') roundId: string) {
    if (!userId || !roundId) {
      throw new BadRequestException('userId and roundId are required');
    }
    return this.tapsService.tap(userId, roundId);
  }

  @Get('stats')
  async getStats(@Query('userId') userId: string, @Query('roundId') roundId: string) {
    if (!userId || !roundId) {
      throw new BadRequestException('userId and roundId are required');
    }
    return this.tapsService.getUserStats(userId, roundId);
  }
}

