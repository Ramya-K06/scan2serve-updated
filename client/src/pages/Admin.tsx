import { useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import { Settings, LogOut, Plus, Edit2, Trash2, Download, ShoppingBag, DollarSign, TrendingUp, Calendar, Leaf, X, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useStore, Dish } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

const categories = ['Starters', 'Main Course', 'South Indian', 'Breads', 'Desserts', 'Beverages'];

export default function Admin() {
  const [, setLocation] = useLocation();
  const { dishes, orders, addDish, updateDish, deleteDish, logoutAdmin, isAdminLoggedIn, getOrdersByDateRange } = useStore();
  const { toast } = useToast();

  const [showDishDialog, setShowDishDialog] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [dishForm, setDishForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Main Course',
    image: '',
    isVeg: true,
    available: true,
  });

  const [dateRange, setDateRange] = useState({
    startDate: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });



  if (!isAdminLoggedIn) {
    setLocation('/admin-login');
    return null;
  }

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = orders.filter((o) => new Date(o.createdAt) >= today);
    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const todaySales = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    return { totalOrders, totalSales, todayOrders: todayOrders.length, todaySales };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const start = startOfDay(new Date(dateRange.startDate));
    const end = endOfDay(new Date(dateRange.endDate));
    return getOrdersByDateRange(start, end);
  }, [dateRange, getOrdersByDateRange]);

  const reportStats = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const avgOrderValue = filteredOrders.length > 0 ? Math.round(totalRevenue / filteredOrders.length) : 0;

    const itemsSold: Record<string, number> = {};
    filteredOrders.forEach((order) => {
      order.items.forEach((item) => {
        itemsSold[item.dish.name] = (itemsSold[item.dish.name] || 0) + item.quantity;
      });
    });

    const topItems = Object.entries(itemsSold)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { totalRevenue, avgOrderValue, topItems, orderCount: filteredOrders.length };
  }, [filteredOrders]);

  const openAddDish = () => {
    setEditingDish(null);
    setDishForm({
      name: '',
      description: '',
      price: '',
      category: 'Main Course',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
      isVeg: true,
      available: true,
    });
    setShowDishDialog(true);
  };

  const openEditDish = (dish: Dish) => {
    setEditingDish(dish);
    setDishForm({
      name: dish.name,
      description: dish.description,
      price: dish.price.toString(),
      category: dish.category,
      image: dish.image,
      isVeg: dish.isVeg,
      available: dish.available,
    });
    setShowDishDialog(true);
  };

  const handleSaveDish = () => {
    if (!dishForm.name || !dishForm.price) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in name and price',
        variant: 'destructive',
      });
      return;
    }

    const dishData = {
      name: dishForm.name,
      description: dishForm.description,
      price: parseFloat(dishForm.price),
      category: dishForm.category,
      image: dishForm.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
      isVeg: dishForm.isVeg,
      available: dishForm.available,
    };

    if (editingDish) {
      updateDish(editingDish.id, dishData);
      toast({ title: 'Dish Updated', description: `${dishForm.name} has been updated` });
    } else {
      addDish(dishData);
      toast({ title: 'Dish Added', description: `${dishForm.name} has been added to the menu` });
    }

    setShowDishDialog(false);
  };

  const handleDeleteDish = (dish: Dish) => {
    if (confirm(`Are you sure you want to delete "${dish.name}"?`)) {
      deleteDish(dish.id);
      toast({ title: 'Dish Deleted', description: `${dish.name} has been removed` });
    }
  };

  const downloadReport = () => {
    // Generate URL with date params
    const startDate = dateRange.startDate;
    const endDate = dateRange.endDate;

    // Direct link to the API endpoint which will trigger browser download
    window.open(`/api/download/orders?startDate=${startDate}&endDate=${endDate}`, '_blank');
  };



  const handleLogout = () => {
    logoutAdmin();
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-100 to-zinc-100">
      <header className="sticky top-0 z-50 glass border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-display font-bold">Admin Dashboard</h1>
                <p className="text-xs text-muted-foreground">Scan2Serve</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-white/90">
            <CardContent className="p-4 text-center">
              <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.todayOrders}</p>
              <p className="text-xs text-muted-foreground">Orders Today</p>
            </CardContent>
          </Card>
          <Card className="bg-white/90">
            <CardContent className="p-4 text-center">
              <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">₹{stats.todaySales}</p>
              <p className="text-xs text-muted-foreground">Today's Sales</p>
            </CardContent>
          </Card>
          <Card className="bg-white/90">
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{stats.totalOrders}</p>
              <p className="text-xs text-muted-foreground">Total Orders</p>
            </CardContent>
          </Card>
          <Card className="bg-white/90">
            <CardContent className="p-4 text-center">
              <DollarSign className="w-8 h-8 mx-auto mb-2 text-purple-500" />
              <p className="text-2xl font-bold">₹{stats.totalSales}</p>
              <p className="text-xs text-muted-foreground">Total Revenue</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="menu" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="menu" data-testid="tab-menu">Menu Management</TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="menu" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-display font-semibold">Menu Items ({dishes.length})</h2>
              <Button onClick={openAddDish} className="gradient-primary" data-testid="button-add-dish">
                <Plus className="w-4 h-4 mr-2" /> Add New Dish
              </Button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dishes.map((dish) => (
                <Card key={dish.id} className="bg-white/90 overflow-hidden" data-testid={`admin-dish-${dish.id}`}>
                  <div className="relative h-32 overflow-hidden">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover"
                    />
                    {!dish.available && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Badge variant="destructive">Unavailable</Badge>
                      </div>
                    )}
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
                        <p className="text-xs text-muted-foreground">{dish.category}</p>
                      </div>
                      <span className="font-bold text-primary">₹{dish.price}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {dish.description}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openEditDish(dish)}
                        data-testid={`button-edit-${dish.id}`}
                      >
                        <Edit2 className="w-4 h-4 mr-1" /> Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive"
                        onClick={() => handleDeleteDish(dish)}
                        data-testid={`button-delete-${dish.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card className="bg-white/90">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <Calendar className="w-5 h-5" /> Select Date Range
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                      data-testid="input-start-date"
                    />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                      data-testid="input-end-date"
                    />
                  </div>
                </div>
                <Button onClick={downloadReport} className="w-full gradient-primary" data-testid="button-download-report">
                  <Download className="w-4 h-4 mr-2" /> Download Report
                </Button>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-3 gap-4">
              <Card className="bg-white/90">
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-primary">{reportStats.orderCount}</p>
                  <p className="text-sm text-muted-foreground">Orders in Period</p>
                </CardContent>
              </Card>
              <Card className="bg-white/90">
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-green-500">₹{reportStats.totalRevenue}</p>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                </CardContent>
              </Card>
              <Card className="bg-white/90">
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-blue-500">₹{reportStats.avgOrderValue}</p>
                  <p className="text-sm text-muted-foreground">Avg Order Value</p>
                </CardContent>
              </Card>
            </div>

            {reportStats.topItems.length > 0 && (
              <Card className="bg-white/90">
                <CardHeader>
                  <CardTitle className="font-display">Top Selling Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {reportStats.topItems.map(([name, count], idx) => (
                      <div key={name} className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold
                          ${idx === 0 ? 'bg-yellow-500' : idx === 1 ? 'bg-gray-400' : idx === 2 ? 'bg-amber-600' : 'bg-slate-400'}`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{name}</p>
                        </div>
                        <Badge variant="secondary">{count} sold</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="bg-white/90">
              <CardHeader>
                <CardTitle className="font-display">Order History</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredOrders.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No orders found in this date range
                  </p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {filteredOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="font-medium">#{order.id}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.customerName} • Table {order.tableNumber}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(order.createdAt), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary">₹{order.totalAmount}</p>
                          <Badge variant={order.status === 'served' ? 'default' : 'secondary'}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>


        </Tabs>
      </div>

      <Dialog open={showDishDialog} onOpenChange={setShowDishDialog}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingDish ? 'Edit Dish' : 'Add New Dish'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Dish Name *</Label>
              <Input
                id="name"
                placeholder="Enter dish name"
                value={dishForm.name}
                onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                data-testid="input-dish-name"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter dish description"
                value={dishForm.description}
                onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                data-testid="input-dish-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Price (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="Enter price"
                  value={dishForm.price}
                  onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                  data-testid="input-dish-price"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={dishForm.category}
                  onValueChange={(value) => setDishForm({ ...dishForm, category: value })}
                >
                  <SelectTrigger data-testid="select-dish-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                placeholder="Enter image URL"
                value={dishForm.image}
                onChange={(e) => setDishForm({ ...dishForm, image: e.target.value })}
                data-testid="input-dish-image"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch
                  checked={dishForm.isVeg}
                  onCheckedChange={(checked) => setDishForm({ ...dishForm, isVeg: checked })}
                  data-testid="switch-dish-veg"
                />
                <Label>Vegetarian</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={dishForm.available}
                  onCheckedChange={(checked) => setDishForm({ ...dishForm, available: checked })}
                  data-testid="switch-dish-available"
                />
                <Label>Available</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDishDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveDish} className="gradient-primary" data-testid="button-save-dish">
              <Save className="w-4 h-4 mr-2" /> Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
