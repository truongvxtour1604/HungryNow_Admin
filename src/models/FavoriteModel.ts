import type { ComboModel } from './ComboModel';
import type { FoodModel } from './FoodModel';
import type { UserModel } from './UserModel';

export interface FavoriteModel {
  _id: string;
  userId: UserModel;
  itemId: FoodModel | ComboModel;
  itemType: 'Food' | 'Combo';
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}
