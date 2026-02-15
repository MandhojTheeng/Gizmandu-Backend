/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Injectable,
  OnModuleInit,
  OnApplicationShutdown,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService for NestJS + Prisma 4.x
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnApplicationShutdown
{
  async onModuleInit() {
    await this.$connect();
    console.log('✅ Prisma connected to database');
  }

  async onApplicationShutdown(_signal?: string) {
    await this.$disconnect();
    console.log('⚡ Prisma disconnected');
  }
}
