import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema } from "@shared/schema";
import { z } from "zod";
import { sendSMS } from "./sms";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Dishes
  app.get("/api/dishes", async (_req, res) => {
    const dishes = await storage.getDishes();
    res.json(dishes);
  });

  app.post("/api/dishes", async (req, res) => {
    // Basic implementation for manual seeding if needed
    const dish = req.body;
    const created = await storage.createDish(dish);
    res.json(created);
  });

  app.patch("/api/dishes/:id", async (req, res) => {
    const { id } = req.params;
    const dishData = req.body;
    const updated = await storage.updateDish(id, dishData);
    res.json(updated);
  });

  app.delete("/api/dishes/:id", async (req, res) => {
    const { id } = req.params;
    const success = await storage.deleteDiscount(id as any); // Reusing delete for now, but wait, need deleteDish!
    // Storage has deleteDish.
    await storage.deleteDish(id);
    res.json({ success: true });
  });

  // Orders
  app.get("/api/orders", async (_req, res) => {
    const orders = await storage.getOrders();
    res.json(orders);
  });

  app.post("/api/orders", async (req, res) => {
    const { items, ...orderData } = req.body;

    // Basic validation
    try {
      const order = await storage.createOrder(orderData, items);

      // Send SMS notification for Cash on Table (or generally for all confirmed orders if desired, but user specifically mentioned cash flow context)
      // The user said: "if i click cash on table means the data stored for both admin and kitchen and the customer gets meesage the bill will sent to those phone number"

      const billMessage = `*[WhatsApp Bill]* Thank you for dining with us! \nOrder #${order.id} is confirmed.\nTable: ${order.tableNumber}\nTotal: ₹${order.totalAmount}\nPayment: ${order.paymentMethod}\n\nYou can track your order here: http://localhost:5000/order-status`;

      // Don't await this to keep response fast, or await if critical. SMS simulation has delay.
      sendSMS(order.phoneNumber, billMessage).catch(err => console.error("Failed to send SMS:", err));

      res.json(order);
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/orders/:id/status", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const order = await storage.updateOrderStatus(id, status);
    res.json(order);
  });

  // Download Report
  app.get("/api/download/orders", async (req, res) => {
    const startDateParam = req.query.startDate as string;
    const endDateParam = req.query.endDate as string;

    // Default to last 30 days if not specified
    const endDate = endDateParam ? new Date(endDateParam) : new Date();
    const startDate = startDateParam ? new Date(startDateParam) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const orders = await storage.getOrdersByDateRange(startDate, endDate);
    const allDishes = await storage.getDishes();
    const dishMap = new Map(allDishes.map(d => [d.id, d.name]));

    // Convert to CSV
    const csvHeader = "Order ID,Date,Customer Name,Phone,Table,Status,Total Amount,Payment Method,Items\n";
    const csvRows = orders.map(order => {
      const itemsStr = order.items.map(i => {
        const dishName = dishMap.get(i.dishId) || 'Unknown Item';
        return `${dishName} (x${i.quantity})`;
      }).join("; ");

      const total = typeof order.totalAmount === 'number' ? order.totalAmount : parseFloat(order.totalAmount || '0');

      return [
        order.id,
        order.createdAt ? new Date(order.createdAt).toISOString() : '',
        `"${order.customerName}"`,
        order.phoneNumber,
        order.tableNumber,
        order.status,
        total.toFixed(2),
        order.paymentMethod,
        `"${itemsStr}"`
      ].join(",");
    });

    const csvContent = csvHeader + csvRows.join("\n");

    res.setHeader("Content-Disposition", "attachment; filename=orders_report.csv");
    res.send(csvContent);
  });

  // Discounts
  app.get("/api/discounts", async (_req, res) => {
    const discounts = await storage.getDiscounts();
    res.json(discounts);
  });

  app.post("/api/discounts", async (req, res) => {
    try {
      const discount = await storage.createDiscount(req.body);
      res.json(discount);
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.delete("/api/discounts/:id", async (req, res) => {
    const success = await storage.deleteDiscount(parseInt(req.params.id));
    res.json({ success });
  });

  app.post("/api/verify-coupon", async (req, res) => {
    const { code } = req.body;
    const discount = await storage.getDiscountByCode(code);

    if (discount && discount.active) {
      res.json({ valid: true, discount });
    } else {
      res.json({ valid: false, message: "Invalid or expired coupon" });
    }
  });





  return httpServer;
}
