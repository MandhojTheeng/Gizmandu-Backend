/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * CREATE: Uses direct categoryId assignment for maximum stability.
   */
  async create(dto: CreateProductDto) {
    const { images, categoryId, ...productData } = dto;

    if (categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: categoryId },
      });
      if (!category)
        throw new BadRequestException(`Category ${categoryId} not found`);
    }

    return this.prisma.product.create({
      data: {
        ...productData,
        categoryId: categoryId || null, // Direct ID assignment
        images: images?.length
          ? {
              create: images.map((url) => ({ url })),
            }
          : undefined,
      },
      include: { images: true, category: true },
    });
  }

  /**
   * FIND ALL: Fetches everything with relations.
   */
  async findAll() {
    return this.prisma.product.findMany({
      include: { images: true, category: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * FIND ONE: Standard lookup.
   */
  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { images: true, category: true },
    });
    if (!product) throw new NotFoundException(`Product #${id} not found`);
    return product;
  }

  /**
   * UPDATE: Uses a safe image replacement strategy and direct categoryId assignment.
   */
  async update(id: number, dto: UpdateProductDto) {
    await this.findOne(id); // Ensure product exists

    const { images, categoryId, ...productData } = dto;

    return this.prisma.product.update({
      where: { id },
      data: {
        ...productData,
        // Update categoryId only if provided in the DTO
        categoryId: categoryId !== undefined ? categoryId : undefined,
        // Atomic Image Replacement
        images: images
          ? {
              deleteMany: {}, // Deletes existing images for this product
              create: images.map((url) => ({ url })), // Creates the new list
            }
          : undefined,
      },
      include: { images: true, category: true },
    });
  }

  /**
   * REMOVE: Automatic image cleanup via database Cascade.
   */
  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.product.delete({ where: { id } });
  }
}
