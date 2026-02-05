import { useState, useMemo } from 'react';
import { Link, useLocation } from 'wouter';
import { ShoppingCart, Plus, Minus, ArrowLeft, Leaf, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useStore, Dish } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export default function Menu() {
  const [, setLocation] = useLocation();
  const { dishes, cart, customerInfo, setCustomerInfo, addToCart, updateCartItemQuantity } = useStore();
  const { toast } = useToast();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCustomerDialog, setShowCustomerDialog] = useState(!customerInfo);
  const [showDishDialog, setShowDishDialog] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [specialInstructions, setSpecialInstructions] = useState('');
  
  const [formData, setFormData] = useState({
    name: customerInfo?.name || '',
    phoneNumber: customerInfo?.phoneNumber || '',
    tableNumber: customerInfo?.tableNumber || '',
  });

  const categories = useMemo(() => {
    const cats = ['All', ...new Set(dishes.map((d) => d.category))];
    return cats;
  }, [dishes]);

  const filteredDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchesCategory = selectedCategory === 'All' || dish.category === selectedCategory;
      const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch && dish.available;
    });
  }, [dishes, selectedCategory, searchQuery]);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getCartQuantity = (dishId: string) => {
    const item = cart.find((i) => i.dish.id === dishId);
    return item?.quantity || 0;
  };

  const handleCustomerSubmit = () => {
    if (!formData.name || !formData.phoneNumber || !formData.tableNumber) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }
    setCustomerInfo(formData);
    setShowCustomerDialog(false);
    toast({
      title: 'Welcome!',
      description: `Hello ${formData.name}, you can now browse and order`,
    });
  };

  const handleDishClick = (dish: Dish) => {
    setSelectedDish(dish);
    setSpecialInstructions('');
    setShowDishDialog(true);
  };

  const handleAddWithInstructions = () => {
    if (selectedDish) {
      const existingItem = cart.find(item => item.dish.id === selectedDish.id);
      if (existingItem) {
        updateCartItemQuantity(selectedDish.id, existingItem.quantity + 1);
      } else {
        addToCart(selectedDish, specialInstructions);
      }
      toast({
        title: 'Added to Cart',
        description: `${selectedDish.name} added to your order`,
      });
      setShowDishDialog(false);
    }
  };

  const handleQuickAdd = (dish: Dish, e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(dish);
    toast({
      title: 'Added to Cart',
      description: `${dish.name} added to your order`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <header className="sticky top-0 z-50 glass border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-display font-bold text-gradient">Scan2Serve</h1>
                {customerInfo && (
                  <p className="text-xs text-muted-foreground">
                    Table {customerInfo.tableNumber} • {customerInfo.name}
                  </p>
                )}
              </div>
            </div>
            <Button 
              onClick={() => setLocation('/cart')} 
              className="relative gradient-primary"
              data-testid="button-cart"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Cart
              {cartItemCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center bg-red-500">
                  {cartItemCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/80"
            data-testid="input-search"
          />
          {searchQuery && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-2 top-1/2 -translate-y-1/2"
              onClick={() => setSearchQuery('')}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              className={selectedCategory === category ? 'gradient-primary' : 'bg-white/80'}
              onClick={() => setSelectedCategory(category)}
              data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </Button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {filteredDishes.map((dish) => {
            const quantity = getCartQuantity(dish.id);
            return (
              <Card 
                key={dish.id} 
                className="overflow-hidden hover:shadow-lg transition-all cursor-pointer bg-white/90"
                onClick={() => handleDishClick(dish)}
                data-testid={`card-dish-${dish.id}`}
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  {dish.isVeg && (
                    <Badge className="absolute top-2 left-2 bg-green-500">
                      <Leaf className="w-3 h-3 mr-1" /> Veg
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-display font-semibold">{dish.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{dish.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-lg font-bold text-primary">₹{dish.price}</span>
                    {quantity > 0 ? (
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button 
                          size="icon" 
                          variant="outline" 
                          className="h-8 w-8"
                          onClick={() => updateCartItemQuantity(dish.id, quantity - 1)}
                          data-testid={`button-decrease-${dish.id}`}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-6 text-center font-semibold">{quantity}</span>
                        <Button 
                          size="icon" 
                          className="h-8 w-8 gradient-primary"
                          onClick={() => updateCartItemQuantity(dish.id, quantity + 1)}
                          data-testid={`button-increase-${dish.id}`}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        size="sm" 
                        className="gradient-primary"
                        onClick={(e) => handleQuickAdd(dish, e)}
                        data-testid={`button-add-${dish.id}`}
                      >
                        <Plus className="w-4 h-4 mr-1" /> Add
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredDishes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No dishes found matching your criteria</p>
          </div>
        )}
      </div>

      <Dialog open={showCustomerDialog} onOpenChange={setShowCustomerDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Welcome to Scan2Serve</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                data-testid="input-customer-name"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                placeholder="Enter phone number"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                data-testid="input-customer-phone"
              />
            </div>
            <div>
              <Label htmlFor="table">Table Number</Label>
              <Input
                id="table"
                placeholder="Enter table number"
                value={formData.tableNumber}
                onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                data-testid="input-customer-table"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleCustomerSubmit} className="w-full gradient-primary" data-testid="button-submit-customer">
              Start Ordering
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDishDialog} onOpenChange={setShowDishDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">{selectedDish?.name}</DialogTitle>
          </DialogHeader>
          {selectedDish && (
            <div className="space-y-4">
              <img
                src={selectedDish.image}
                alt={selectedDish.name}
                className="w-full h-48 object-cover rounded-lg"
              />
              <p className="text-muted-foreground">{selectedDish.description}</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-primary">₹{selectedDish.price}</span>
                {selectedDish.isVeg && (
                  <Badge className="bg-green-500">
                    <Leaf className="w-3 h-3 mr-1" /> Vegetarian
                  </Badge>
                )}
              </div>
              <div>
                <Label htmlFor="instructions">Special Instructions (Optional)</Label>
                <Textarea
                  id="instructions"
                  placeholder="E.g., Less spicy, no onions, extra cheese..."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="mt-2"
                  data-testid="input-special-instructions"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={handleAddWithInstructions} className="w-full gradient-primary" data-testid="button-add-to-cart">
              <Plus className="w-4 h-4 mr-2" /> Add to Cart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
