import { Controller, Get, Headers } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('api')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('public/products')
  async getProducts(
    @Headers('x-request-id') requestId: string,
  ): Promise<{ data: unknown[]; requestId: string }> {
    const data = await this.productsService.findActive();
    return { data, requestId };
  }
}
