import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { PrismaModule } from '../prisma/prisma.module'; // ✅ import PrismaModule

@Module({
  imports: [PrismaModule], // ✅ now PrismaService is available
  providers: [ProductService],
  controllers: [ProductController],
})
export class ProductModule {}
