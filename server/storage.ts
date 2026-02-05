import memorystore from "memorystore";

import { users, dishes, orders, orderItems, discounts } from "@shared/schema";
import type { User, InsertUser, Dish, Order, OrderItem, Discount, InsertDiscount } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import session from "express-session";
import pgStore from "express-pg-session";
import { poolConnection } from "./db";

// Use express-pg-session but we need to trick it or use a compatible store.
// Alternatively, standard memorystore is fine for session if we don't need persistent sessions across restarts strictly, 
// but for a 'pg' requirement, let's stick to memory store for session to keep it simple unless requested.
// The user asked for "pg for database", mainly for data. I'll stick to MemoryStore for sessions for simplicity unless it complicates things.
// Actually, let's keep it simple.

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Dish operations
  getDishes(): Promise<Dish[]>;
  getDish(id: string): Promise<Dish | undefined>;
  createDish(dish: Dish): Promise<Dish>;
  updateDish(id: string, dish: Partial<Dish>): Promise<Dish | undefined>;
  deleteDish(id: string): Promise<boolean>;

  // Order operations
  createOrder(order: Order, items: Omit<OrderItem, 'id' | 'orderId'>[]): Promise<Order & { items: OrderItem[] }>;
  getOrders(): Promise<(Order & { items: OrderItem[] })[]>;
  getOrder(id: string): Promise<(Order & { items: OrderItem[] }) | undefined>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  getOrdersByDateRange(startDate: Date, endDate: Date): Promise<(Order & { items: OrderItem[] })[]>;

  // session store
  sessionStore: session.Store;

  // Discount operations
  getDiscounts(): Promise<Discount[]>;
  createDiscount(discount: InsertDiscount): Promise<Discount>;
  getDiscountByCode(code: string): Promise<Discount | undefined>;
  deleteDiscount(id: number): Promise<boolean>;
  clearOrders(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    const MemoryStore = memorystore(session);

    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [result] = await db.insert(users).values(insertUser);
    // insertId is simpler in pg, but Drizzle abstract it. 
    // For pg, result has insertId.
    const id = (result as any).insertId;
    return { ...insertUser, id };
  }

  // Dish operations
  async getDishes(): Promise<Dish[]> {
    return await db.select().from(dishes);
  }

  async getDish(id: string): Promise<Dish | undefined> {
    const [dish] = await db.select().from(dishes).where(eq(dishes.id, id));
    return dish;
  }

  async createDish(dish: Dish): Promise<Dish> {
    await db.insert(dishes).values(dish);
    return dish;
  }

  async updateDish(id: string, dishUpdate: Partial<Dish>): Promise<Dish | undefined> {
    await db.update(dishes).set(dishUpdate).where(eq(dishes.id, id));
    return this.getDish(id);
  }

  async deleteDish(id: string): Promise<boolean> {
    const [result] = await db.delete(dishes).where(eq(dishes.id, id));
    return (result as any).affectedRows > 0;
  }

  // Order operations
  async createOrder(order: Order, items: Omit<OrderItem, 'id' | 'orderId'>[]): Promise<Order & { items: OrderItem[] }> {
    // Transaction ideally
    await db.insert(orders).values(order);

    // Insert items
    const itemsToInsert = items.map(item => ({
      ...item,
      orderId: order.id
    }));

    if (itemsToInsert.length > 0) {
      await db.insert(orderItems).values(itemsToInsert);
    }

    // refetch to get clean IDs if needed, but we used UUIDs/Strings for OrderID so we can construct return.
    // OrderItems have auto-increment IDs which we might not have immediately without refetch, but frontend might not need them immediately.
    // Let's refetch to be safe.
    return (await this.getOrder(order.id))!;
  }

  async getOrders(): Promise<(Order & { items: OrderItem[] })[]> {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));

    // N+1 problem here but simplest implementation for now. Drizzle "with" query is better if defined relations.
    // Since we didn't define relations in schema explicitly (using references), we do manual join or loop.
    const result: (Order & { items: OrderItem[] })[] = [];

    for (const order of allOrders) {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      result.push({ ...order, items });
    }

    return result;
  }

  async getOrder(id: string): Promise<(Order & { items: OrderItem[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
    return { ...order, items };
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    await db.update(orders).set({ status }).where(eq(orders.id, id));
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrdersByDateRange(startDate: Date, endDate: Date): Promise<(Order & { items: OrderItem[] })[]> {
    const allOrders = await db.select().from(orders).where(
      and(
        gte(orders.createdAt, startDate),
        lte(orders.createdAt, endDate)
      )
    );

    const result: (Order & { items: OrderItem[] })[] = [];

    for (const order of allOrders) {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      result.push({ ...order, items });
    }

    return result;
  }

  // Discount operations
  async getDiscounts(): Promise<Discount[]> {
    return await db.select().from(discounts);
  }

  async createDiscount(insertDiscount: InsertDiscount): Promise<Discount> {
    const [result] = await db.insert(discounts).values(insertDiscount);
    const id = (result as any).insertId;
    return { ...insertDiscount, id, active: insertDiscount.active ?? true };
  }

  async getDiscountByCode(code: string): Promise<Discount | undefined> {
    const [discount] = await db.select().from(discounts).where(eq(discounts.code, code));
    return discount;
  }

  async deleteDiscount(id: number): Promise<boolean> {
    const [result] = await db.delete(discounts).where(eq(discounts.id, id));
    return (result as any).affectedRows > 0;
  }

  async clearOrders(): Promise<void> {
    await db.delete(orderItems);
    await db.delete(orders);
  }
}

export const storage = new DatabaseStorage();
