import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async findActive(): Promise<Product[]> {
    return this.productRepo.find({
      where: { isActive: true },
      order: { priceKrw: 'ASC' },
    });
  }

  async seed(): Promise<void> {
    const count = await this.productRepo.count();
    if (count > 0) return;

    const products = [
      {
        name: 'Basic',
        priceKrw: 9900,
        reportDepth: { pageRange: '3-5', sections: ['summary', 'checklist'] },
        isActive: true,
      },
      {
        name: 'Plus',
        priceKrw: 19900,
        reportDepth: {
          pageRange: '5-8',
          sections: ['summary', 'checklist', 'nextSteps'],
        },
        isActive: true,
      },
      {
        name: 'Pro',
        priceKrw: 29900,
        reportDepth: {
          pageRange: '8-12',
          sections: ['summary', 'checklist', 'nextSteps', 'detailed'],
        },
        isActive: true,
      },
    ];

    for (const p of products) {
      await this.productRepo.save(this.productRepo.create(p));
    }
  }
}
