import type { CartItem, Product, UserEvent } from "../types";

/**
 * Storage boundary. The database is still undecided — everything in the app
 * talks to this interface only. To adopt Postgres/Mongo/SQLite/etc., implement
 * this interface and swap it in src/server.ts. Nothing else changes.
 */
export interface Repository {
  listProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;

  addEvent(e: UserEvent): Promise<void>;
  /** Events newer than `since` (epoch ms). */
  listEvents(since: number): Promise<UserEvent[]>;
  listUserEvents(userId: string, since: number): Promise<UserEvent[]>;

  getCart(userId: string): Promise<CartItem[]>;
  setCart(userId: string, items: CartItem[]): Promise<void>;
}
