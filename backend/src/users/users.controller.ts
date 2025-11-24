import { Controller, Post, Body, Get, Param, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async createOrGet(@Body('username') username: string) {
    if (!username) {
      throw new BadRequestException('Username is required');
    }
    return this.usersService.findOrCreate(username);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}

