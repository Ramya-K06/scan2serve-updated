import { create } from 'zustand';
import { apiRequest } from '@/lib/queryClient'; // Assuming this helper exists or I should use native fetch. 
// Based on file list, queryClient isn't visible in root, but 'client' folder has subfolders.
// Let's check if queryClient exists or use standard fetch. 
// I'll stick to standard fetch to be safe or minimal code.

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isVeg: boolean;
  available: boolean;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
  specialInstructions: string;
}

export interface Order {
  id: string;
  customerName: string;
  phoneNumber: string;
  tableNumber: string;
  items: CartItem[]; // Note: Backend returns OrderItem structure, frontend expects CartItem-like structure for display. 
  // We might need to map it or adjust the type.
  status: 'pending' | 'preparing' | 'ready' | 'served';
  totalAmount: number;
  createdAt: Date;
  paymentMethod: 'cash' | 'online';
}

export interface CustomerInfo {
  name: string;
  phoneNumber: string;
  tableNumber: string;
}

export interface Discount {
  id: number;
  code: string;
  percentage: number;
  active: boolean;
}

interface AppStore {
  dishes: Dish[];
  cart: CartItem[];
  orders: Order[];
  discounts: Discount[];
  appliedDiscount: Discount | null;
  customerInfo: CustomerInfo | null;
  isAdminLoggedIn: boolean;
  isKitchenLoggedIn: boolean;

  fetchDishes: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchDiscounts: () => Promise<void>;

  setCustomerInfo: (info: CustomerInfo) => void;
  addToCart: (dish: Dish, specialInstructions?: string) => void;
  removeFromCart: (dishId: string) => void;
  updateCartItemQuantity: (dishId: string, quantity: number) => void;
  updateCartItemInstructions: (dishId: string, instructions: string) => void;
  clearCart: () => void;
  placeOrder: (paymentMethod: 'cash' | 'online') => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  addDish: (dish: Omit<Dish, 'id'>) => Promise<void>;
  updateDish: (id: string, dish: Partial<Dish>) => Promise<void>;
  deleteDish: (id: string) => Promise<void>;
  getOrdersByDateRange: (startDate: Date, endDate: Date) => Order[];

  addDiscount: (discount: Omit<Discount, 'id'>) => Promise<void>;
  deleteDiscount: (id: number) => Promise<void>;
  verifyCoupon: (code: string) => Promise<Discount | null>;
  applyDiscount: (discount: Discount | null) => void;

  // Admin/Kitchen login (keep local for now as auth wasn't explicitly requested to be changed to DB-backed auth fully yet, just "nodejs backend")
  loginAdmin: (password: string) => boolean;
  loginKitchen: (password: string) => boolean;
  logoutAdmin: () => void;
  logoutKitchen: () => void;
}

// Generate Order ID helper - moved to backend but needed for optimisitc or just rely on backend return.

export const useStore = create<AppStore>((set, get) => ({
  dishes: [],
  cart: [],
  orders: [],
  discounts: [],
  appliedDiscount: null,
  customerInfo: null,
  isAdminLoggedIn: false,
  isKitchenLoggedIn: false,

  fetchDiscounts: async () => {
    try {
      const res = await fetch('/api/discounts');
      if (res.ok) {
        const data = await res.json();
        set({ discounts: data });
      }
    } catch (error) {
      console.error("Failed to fetch discounts", error);
    }
  },

  fetchDishes: async () => {
    try {
      const res = await fetch('/api/dishes');
      if (res.ok) {
        const data = await res.json();
        // Ensure types match
        const mappedDishes = data.map((d: any) => ({
          ...d,
          price: typeof d.price === 'string' ? parseFloat(d.price) : d.price,
          isVeg: Boolean(d.isVeg),
          available: Boolean(d.available)
        }));
        set({ dishes: mappedDishes });
      }
    } catch (error) {
      console.error("Failed to fetch dishes", error);
    }
  },

  fetchOrders: async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        // Map backend order items to frontend structure if needed
        // Backend: items: [{ dishId, quantity... }]
        // Frontend UI expects items to have 'dish' object for details.
        // We need to join with local dishes state.

        const { dishes } = get();
        const mappedOrders = data.map((o: any) => ({
          ...o,
          createdAt: new Date(o.createdAt),
          totalAmount: parseFloat(o.totalAmount),
          items: o.items.map((i: any) => {
            const dish = dishes.find(d => d.id === i.dishId) || { name: 'Unknown', price: 0 } as Dish;
            return {
              dish,
              quantity: i.quantity,
              specialInstructions: i.specialInstructions
            };
          })
        }));

        set({ orders: mappedOrders });
      }
    } catch (error) {
      console.error("Failed to fetch orders", error);
    }
  },

  setCustomerInfo: (info) => set({ customerInfo: info }),

  addToCart: (dish, specialInstructions = '') => {
    const { cart } = get();
    const existingItem = cart.find((item) => item.dish.id === dish.id);

    if (existingItem) {
      set({
        cart: cart.map((item) =>
          item.dish.id === dish.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      });
    } else {
      set({ cart: [...cart, { dish, quantity: 1, specialInstructions }] });
    }
  },

  removeFromCart: (dishId) => {
    set({ cart: get().cart.filter((item) => item.dish.id !== dishId) });
  },

  updateCartItemQuantity: (dishId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(dishId);
    } else {
      set({
        cart: get().cart.map((item) =>
          item.dish.id === dishId ? { ...item, quantity } : item
        ),
      });
    }
  },

  updateCartItemInstructions: (dishId, instructions) => {
    set({
      cart: get().cart.map((item) =>
        item.dish.id === dishId ? { ...item, specialInstructions: instructions } : item
      ),
    });
  },

  clearCart: () => set({ cart: [] }),

  placeOrder: async (paymentMethod) => {
    const { cart, customerInfo } = get();
    // Calculate total
    const totalAmount = cart.reduce(
      (sum, item) => sum + item.dish.price * item.quantity,
      0
    );

    const payload = {
      id: crypto.randomUUID(), // Generate ID here or let backend. Schema has ID.
      customerName: customerInfo?.name || 'Guest',
      phoneNumber: customerInfo?.phoneNumber || '0000000000',
      tableNumber: customerInfo?.tableNumber || '0',
      totalAmount,
      paymentMethod,
      status: 'pending',
      items: cart.map(item => ({
        dishId: item.dish.id,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions
      }))
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const newOrder = await res.json();

        // Hydrate items with dish details for UI display
        const { dishes } = get();
        const hydratedOrder = {
          ...newOrder,
          items: newOrder.items.map((i: any) => {
            const dish = dishes.find(d => d.id === i.dishId) || { name: 'Unknown', price: 0 } as Dish;
            return {
              ...i,
              dish
            };
          })
        };

        // Refresh orders
        get().fetchOrders();
        set({ cart: [] });
        return hydratedOrder;
      }
    } catch (e) {
      console.error("Failed to place order", e);
    }
    return null;
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      get().fetchOrders();
    } catch (e) {
      console.error("Failed to update status", e);
    }
  },

  addDish: async (dishData) => {
    const newDish = { ...dishData, id: crypto.randomUUID() }; // Generate ID if backend doesn't return one or let backend. 
    // Backend route /api/dishes allows post.
    try {
      await fetch('/api/dishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDish)
      });
      get().fetchDishes();
    } catch (e) {
      console.error("Failed to add dish", e);
    }
  },

  updateDish: async (id, dishData) => {
    try {
      const res = await fetch(`/api/dishes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dishData)
      });
      if (res.ok) {
        const updatedDish = await res.json();
        set({
          dishes: get().dishes.map((dish) =>
            dish.id === id ? { ...dish, ...updatedDish } : dish
          ),
        });
      }
    } catch (e) {
      console.error(e);
    }
  },

  deleteDish: async (id) => {
    try {
      await fetch(`/api/dishes/${id}`, { method: 'DELETE' });
      set({ dishes: get().dishes.filter((dish) => dish.id !== id) });
    } catch (e) {
      console.error("Failed to delete dish", e);
    }
  },

  addDiscount: async (discountData) => {
    try {
      const res = await fetch('/api/discounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(discountData)
      });
      if (res.ok) {
        get().fetchDiscounts();
      }
    } catch (e) {
      console.error("Failed to add discount", e);
    }
  },

  deleteDiscount: async (id) => {
    try {
      await fetch(`/api/discounts/${id}`, { method: 'DELETE' });
      get().fetchDiscounts();
    } catch (e) {
      console.error("Failed to delete discount", e);
    }
  },

  verifyCoupon: async (code) => {
    try {
      const res = await fetch('/api/verify-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const data = await res.json();
      if (data.valid) {
        return data.discount;
      }
    } catch (e) {
      console.error("Failed to verify coupon", e);
    }
    return null;
  },

  applyDiscount: (discount) => set({ appliedDiscount: discount }),

  getOrdersByDateRange: (startDate, endDate) => {
    return get().orders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= startDate && orderDate <= endDate;
    });
  },

  loginAdmin: (password) => {
    if (password === 'admin123') {
      set({ isAdminLoggedIn: true });
      return true;
    }
    return false;
  },

  loginKitchen: (password) => {
    if (password === 'kitchen123') {
      set({ isKitchenLoggedIn: true });
      return true;
    }
    return false;
  },

  logoutAdmin: () => set({ isAdminLoggedIn: false }),
  logoutKitchen: () => set({ isKitchenLoggedIn: false }),
}));
