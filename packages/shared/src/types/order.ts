import { OrderStatus, PaymentStatus } from '../constants/status';

export interface OrderCreateDto {
  productId: string;
  caseId: string;
}

export interface OrderResponse {
  id: string;
  productId: string;
  amountKrw: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentConfirmDto {
  paymentKey: string;
  orderId: string;
  amount: number;
}

export interface PaymentResponse {
  id: string;
  orderId: string;
  provider: string;
  status: PaymentStatus;
  approvedAt?: string;
}

export interface ProductResponse {
  id: string;
  name: string;
  priceKrw: number;
  reportDepth: Record<string, unknown>;
  isActive: boolean;
}
