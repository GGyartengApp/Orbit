import type { CartItem, Product, UserEvent } from "../types";
import type { Repository } from "./repository";

/** Volatile in-memory implementation: dev/tests only (data lost on restart). */
export class MemoryRepository implements Repository {
  private events: UserEvent[] = [];
  private carts = new Map<string, CartItem[]>();
  private byId: Map<string, Product>;

  constructor(private products: Product[]) {
    this.byId = new Map(products.map((p) => [p.id, p]));
  }
  async listProducts() { return this.products; }
  async getProduct(id: string) { return this.byId.get(id); }
  async addEvent(e: UserEvent) { this.events.push(e); }
  async listEvents(since: number) { return this.events.filter((e) => e.at >= since); }
  async listUserEvents(userId: string, since: number) {
    return this.events.filter((e) => e.userId === userId && e.at >= since);
  }
  async getCart(userId: string) { return this.carts.get(userId) ?? []; }
  async setCart(userId: string, items: CartItem[]) { this.carts.set(userId, items); }
}
