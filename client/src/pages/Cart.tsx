import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, Minus, Plus, Trash2, CreditCard, Banknote, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export default function Cart() {
  const [, setLocation] = useLocation();
  const { cart, customerInfo, updateCartItemQuantity, updateCartItemInstructions, removeFromCart, clearCart, placeOrder, verifyCoupon, applyDiscount, appliedDiscount } = useStore();
  const { toast } = useToast();

  const [showBillDialog, setShowBillDialog] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<any>(null);
  const [editingInstructions, setEditingInstructions] = useState<string | null>(null);
  const [tempInstructions, setTempInstructions] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05);
  const discountAmount = appliedDiscount
    ? Math.round(subtotal * (appliedDiscount.percentage / 100))
    : 0;

  const total = subtotal + tax - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    const discount = await verifyCoupon(couponCode.toUpperCase());
    if (discount) {
      applyDiscount(discount);
      setCouponError('');
      toast({ title: 'Coupon Applied!', description: `${discount.percentage}% OFF applied` });
    } else {
      setCouponError('Invalid coupon code');
      applyDiscount(null);
    }
  };

  const handlePlaceOrder = async (paymentMethod: 'cash' | 'online') => {
    if (paymentMethod === 'online') {
      toast({
        title: 'Coming Soon',
        description: 'Online payment is not available yet. Please use Cash on Table.',
      });
      return;
    }

    if (!customerInfo) {
      toast({
        title: 'Missing Information',
        description: 'Please provide your details first',
        variant: 'destructive',
      });
      setLocation('/menu');
      return;
    }

    if (cart.length === 0) {
      toast({
        title: 'Empty Cart',
        description: 'Add some items to your cart first',
        variant: 'destructive',
      });
      return;
    }

    const order = await placeOrder(paymentMethod);
    if (order) {
      setPlacedOrder(order);
      setShowBillDialog(true);
    }
  };

  const handleCloseBill = () => {
    setShowBillDialog(false);
    setPlacedOrder(null);
    setLocation('/order-status');
  };

  const startEditingInstructions = (dishId: string, currentInstructions: string) => {
    setEditingInstructions(dishId);
    setTempInstructions(currentInstructions);
  };

  const saveInstructions = (dishId: string) => {
    updateCartItemInstructions(dishId, tempInstructions);
    setEditingInstructions(null);
    toast({ title: 'Instructions Updated' });
  };

  if (cart.length === 0 && !showBillDialog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <header className="sticky top-0 z-50 glass border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <Link href="/menu">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-display font-bold text-gradient">Your Cart</h1>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <Trash2 className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-display font-semibold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Add some delicious dishes to get started</p>
          <Link href="/menu">
            <Button className="gradient-primary" data-testid="button-browse-menu">Browse Menu</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <header className="sticky top-0 z-50 glass border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/menu">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-display font-bold text-gradient">Your Cart</h1>
                {customerInfo && (
                  <p className="text-xs text-muted-foreground">
                    Table {customerInfo.tableNumber} • {customerInfo.name}
                  </p>
                )}
              </div>
            </div>
            <Button variant="ghost" onClick={clearCart} className="text-destructive" data-testid="button-clear-cart">
              Clear All
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-4 pb-40">
        <div className="space-y-4">
          {cart.map((item) => (
            <Card key={item.dish.id} className="bg-white/90" data-testid={`cart-item-${item.dish.id}`}>
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <img
                    src={item.dish.image}
                    alt={item.dish.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-display font-semibold">{item.dish.name}</h3>
                        <p className="text-sm text-muted-foreground">₹{item.dish.price} each</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => removeFromCart(item.dish.id)}
                        data-testid={`button-remove-${item.dish.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {editingInstructions === item.dish.id ? (
                      <div className="mt-2 flex gap-2">
                        <Input
                          value={tempInstructions}
                          onChange={(e) => setTempInstructions(e.target.value)}
                          placeholder="E.g., less spicy..."
                          className="text-sm"
                          data-testid={`input-instructions-${item.dish.id}`}
                        />
                        <Button size="sm" onClick={() => saveInstructions(item.dish.id)}>
                          Save
                        </Button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEditingInstructions(item.dish.id, item.specialInstructions)}
                        className="mt-2 text-xs text-primary flex items-center gap-1 hover:underline"
                        data-testid={`button-edit-instructions-${item.dish.id}`}
                      >
                        <MessageSquare className="w-3 h-3" />
                        {item.specialInstructions || 'Add special instructions'}
                      </button>
                    )}

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8"
                          onClick={() => updateCartItemQuantity(item.dish.id, item.quantity - 1)}
                          data-testid={`button-decrease-${item.dish.id}`}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                        <Button
                          size="icon"
                          className="h-8 w-8 gradient-primary"
                          onClick={() => updateCartItemQuantity(item.dish.id, item.quantity + 1)}
                          data-testid={`button-increase-${item.dish.id}`}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      <span className="font-bold text-primary">
                        ₹{item.dish.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 glass border-t p-4">
        <div className="container mx-auto max-w-lg">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax (5%)</span>
              <span>₹{tax}</span>
            </div>

            <div className="py-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Coupon Code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="h-8 text-sm"
                />
                <Button onClick={handleApplyCoupon} size="sm" variant="outline" className="h-8">Apply</Button>
              </div>
              {couponError && <p className="text-xs text-red-500 mt-1">{couponError}</p>}
              {appliedDiscount && <p className="text-xs text-green-600 mt-1">Coupon applied: {appliedDiscount.code}</p>}
            </div>

            {appliedDiscount && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount ({appliedDiscount.percentage}%)</span>
                <span>-₹{discountAmount}</span>
              </div>
            )}

            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">₹{total}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-12"
              onClick={() => handlePlaceOrder('cash')}
              data-testid="button-pay-cash"
            >
              <Banknote className="w-5 h-5 mr-2" />
              Cash on Table
            </Button>
            <Button
              className="h-12 gradient-primary"
              onClick={() => handlePlaceOrder('online')}
              data-testid="button-pay-online"
            >
              <CreditCard className="w-5 h-5 mr-2" />
              Pay Online
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={showBillDialog} onOpenChange={setShowBillDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-center">Order Confirmed!</DialogTitle>
          </DialogHeader>
          {placedOrder && (
            <div className="space-y-4">
              <div className="text-center py-4 bg-green-50 rounded-lg">
                <p className="text-green-600 font-semibold text-lg">Order #{placedOrder.id}</p>
                <p className="text-sm text-muted-foreground">Table {placedOrder.tableNumber}</p>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Order Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {placedOrder.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>
                        {item.dish.name} x{item.quantity}
                        {item.specialInstructions && (
                          <span className="text-xs text-muted-foreground block">
                            Note: {item.specialInstructions}
                          </span>
                        )}
                      </span>
                      <span>₹{item.dish.price * item.quantity}</span>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span>Tax (5%)</span>
                    <span>₹{Math.round(placedOrder.totalAmount * 0.05)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-primary">₹{placedOrder.totalAmount + Math.round(placedOrder.totalAmount * 0.05)}</span>
                  </div>
                </CardContent>
              </Card>

              <div className="text-center text-sm text-muted-foreground">
                <p>Payment Method: {placedOrder.paymentMethod === 'cash' ? 'Cash on Table' : 'Online Payment'}</p>
                <p className="mt-2 font-medium text-green-600">✓ Bill sent to your number and you can track on the track order option</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={handleCloseBill} className="w-full gradient-primary" data-testid="button-track-order">
              Track My Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
