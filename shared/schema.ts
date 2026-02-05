import { pgTable, serial, text, varchar, timestamp, boolean, integer, decimal, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
});

export const dishes = pgTable("dishes", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(), // stored as string in JS, confirm handling
  category: varchar("category", { length: 100 }).notNull(),
  image: text("image").notNull(),
  isVeg: boolean("is_veg").notNull().default(true),
  available: boolean("available").notNull().default(true),
});

export const orders = pgTable("orders", {
  id: varchar("id", { length: 36 }).primaryKey(),
  customerName: varchar("customer_name", { length: 255 }).notNull(),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  tableNumber: varchar("table_number", { length: 20 }).notNull(),
  status: varchar("status", { length: 50 }).notNull().default('pending'), // 'pending' | 'preparing' | 'ready' | 'served'
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(), // 'cash' | 'online'
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: varchar("order_id", { length: 36 }).notNull(),
  dishId: varchar("dish_id", { length: 36 }).notNull(),
  quantity: integer("quantity").notNull(),
  specialInstructions: text("special_instructions"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDishSchema = createInsertSchema(dishes);
export const insertOrderSchema = createInsertSchema(orders);
export const insertOrderItemSchema = createInsertSchema(orderItems);

export const discounts = pgTable("discounts", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  percentage: integer("percentage").notNull(),
  active: boolean("active").notNull().default(true),
});

export const insertDiscountSchema = createInsertSchema(discounts);
export type Discount = typeof discounts.$inferSelect;
export type InsertDiscount = z.infer<typeof insertDiscountSchema>;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Dish = typeof dishes.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
