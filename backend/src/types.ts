export type Category =
  | "electronics" | "fashion" | "groceries" | "home"
  | "beauty" | "school" | "health";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  tags: string[];
  /** Major currency units (GHS by default), 2dp. */
  price: number;
  currency: string;
  /** 0..5 */
  rating: number;
  ratingCount: number;
  stock: number;
  image: string;
  description: string;
}

export type EventType = "view" | "click" | "wishlist" | "add_to_cart" | "purchase";

export interface UserEvent {
  userId: string;
  productId: string;
  type: EventType;
  /** epoch ms */
  at: number;
}

export interface CartItem { productId: string; quantity: number }

export interface Need {
  label: string;
  /** 1 = nice to have ... 5 = needed urgently */
  urgency: 1 | 2 | 3 | 4 | 5;
  quantity: number;
  category?: Category;
}
