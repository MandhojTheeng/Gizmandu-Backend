import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

/**
 * UpdateProductDto inherits all validations from CreateProductDto
 * but makes every field optional.
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
