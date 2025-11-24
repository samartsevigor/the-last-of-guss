import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { RoundsService } from './rounds.service';
import { AdminGuard } from './guards/admin.guard';

@Controller('rounds')
export class RoundsController {
  constructor(private readonly roundsService: RoundsService) {}

  @Post()
  @UseGuards(AdminGuard)
  async create(@Body('userId') userId: string) {
    return this.roundsService.create(userId);
  }

  @Get()
  async findAll() {
    return this.roundsService.findAll();
  }

  @Get('active')
  async getActive() {
    return this.roundsService.getActiveRound();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.roundsService.findOne(id);
  }
}

