import type { ComboModel } from './ComboModel';
import type { FoodModel } from './FoodModel';
import type { InvoiceModel } from './InvoiceModel';
import type { UserModel } from './UserModel';

export interface RatingModel {
  _id: string;
  userId: UserModel;
  itemId: FoodModel | ComboModel;
  itemType: 'Food' | 'Combo';
  invoiceId: InvoiceModel;
  stars: number;
  ratingTitle: string;
  ratingMessage: string;
  replyMessage?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PendingRatingModel {
  itemId: FoodModel | ComboModel;
  type: 'Food' | 'Combo';
  invoiceId: InvoiceModel;
  name?: string;
  description?: string;
  image?: string;
  price?: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  deliveredAt?: string;
}

export interface CreateRatingPayload {
  invoiceId: InvoiceModel;
  itemId: FoodModel | ComboModel;
  itemType: 'Food' | 'Combo';
  stars: number;
  ratingTitle?: string;
  ratingMessage?: string;
  image?: string;
}
