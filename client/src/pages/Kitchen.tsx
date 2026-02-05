import { useMemo } from 'react';
import { Link, useLocation } from 'wouter';
import { ChefHat, Clock, CheckCircle, UtensilsCrossed, LogOut, TrendingUp, ShoppingBag, DollarSign, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStore, Order } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-yellow-500', nextStatus: 'preparing' as const },
  preparing: { label: 'Preparing', color: 'bg-blue-500', nextStatus: 'ready' as const },
  ready: { label: 'Ready', color: 'bg-green-500', nextStatus: 'served' as const },
  served: { label: 'Served', color: 'bg-gray-500', nextStatus: null },
};

export default function Kitchen() {
  const [, setLocation] = useLocation();
  const { orders, updateOrderStatus, logoutKitchen, isKitchenLoggedIn, dishes, updateDish, fetchDishes } = useStore();
  const { toast } = useToast();

  if (!isKitchenLoggedIn) {
    setLocation('/kitchen-login');
    return null;
  }

  const todayOrders = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return orders.filter((order) => new Date(order.createdAt) >= today);
  }, [orders]);

  const stats = useMemo(() => {
    const totalOrders = todayOrders.length;
    const totalSales = todayOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const pendingOrders = todayOrders.filter((o) => o.status === 'pending').length;
    const preparingOrders = todayOrders.filter((o) => o.status === 'preparing').length;
    const completedOrders = todayOrders.filter((o) => o.status === 'served').length;

    return { totalOrders, totalSales, pendingOrders, preparingOrders, completedOrders };
  }, [todayOrders]);

  const activeOrders = orders.filter((o) => o.status !== 'served');

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    updateOrderStatus(orderId, newStatus);
    toast({
      title: 'Status Updated',
      description: `Order marked as ${statusConfig[newStatus].label}`,
    });
  };

  const handleLogout = () => {
    logoutKitchen();
    setLocation('/');
  };

  const getTimeSinceOrder = (createdAt: Date) => {
    const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <header className="sticky top-0 z-50 glass border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full gradient-success flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-display font-bold">Kitchen Dashboard</h1>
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
              <p className="text-2xl font-bold">{stats.totalOrders}</p>
              <p className="text-xs text-muted-foreground">Total Orders Today</p>
            </CardContent>
          </Card>
          <Card className="bg-white/90">
            <CardContent className="p-4 text-center">
              <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">₹{stats.totalSales}</p>
              <p className="text-xs text-muted-foreground">Total Sales</p>
            </CardContent>
          </Card>
          <Card className="bg-white/90">
            <CardContent className="p-4 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
              <p className="text-2xl font-bold">{stats.pendingOrders + stats.preparingOrders}</p>
              <p className="text-xs text-muted-foreground">Active Orders</p>
            </CardContent>
          </Card>
          <Card className="bg-white/90">
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-8 h-8 mx-auto mb-2 text-gray-500" />
              <p className="text-2xl font-bold">{stats.completedOrders}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="active" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="active" data-testid="tab-active-orders">
              Active Orders ({activeOrders.length})
            </TabsTrigger>
            <TabsTrigger value="all" data-testid="tab-all-orders">
              All Today ({todayOrders.length})
            </TabsTrigger>
            <TabsTrigger value="menu" data-testid="tab-menu-management">
              Menu Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            {activeOrders.length === 0 ? (
              <Card className="bg-white/90">
                <CardContent className="p-12 text-center">
                  <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
                  <h3 className="font-display font-semibold text-lg mb-2">All Caught Up!</h3>
                  <p className="text-muted-foreground">No active orders at the moment</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeOrders.map((order) => {
                  const status = statusConfig[order.status];
                  const nextStatus = status.nextStatus;

                  return (
                    <Card key={order.id} className="bg-white/90 overflow-hidden" data-testid={`kitchen-order-${order.id}`}>
                      <div className={`h-2 ${status.color}`} />
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="font-display">#{order.id}</CardTitle>
                            <p className="text-sm text-muted-foreground">
                              Table {order.tableNumber}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge className={`${status.color} text-white`}>
                              {status.label}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {getTimeSinceOrder(order.createdAt)}
                            </p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm bg-muted/50 p-2 rounded">
                              <span className="font-medium">
                                {item.dish.name} x{item.quantity}
                              </span>
                              {item.specialInstructions && (
                                <span className="text-xs text-orange-600 font-medium">
                                  ⚠️ {item.specialInstructions}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          {order.status === 'pending' && (
                            <Button
                              className="flex-1 bg-blue-500 hover:bg-blue-600"
                              onClick={() => handleStatusChange(order.id, 'preparing')}
                              data-testid={`button-start-${order.id}`}
                            >
                              <ChefHat className="w-4 h-4 mr-2" /> Start Preparing
                            </Button>
                          )}
                          {order.status === 'preparing' && (
                            <Button
                              className="flex-1 gradient-success"
                              onClick={() => handleStatusChange(order.id, 'ready')}
                              data-testid={`button-ready-${order.id}`}
                            >
                              <CheckCircle className="w-4 h-4 mr-2" /> Mark Ready
                            </Button>
                          )}
                          {order.status === 'ready' && (
                            <Button
                              className="flex-1"
                              variant="secondary"
                              onClick={() => handleStatusChange(order.id, 'served')}
                              data-testid={`button-served-${order.id}`}
                            >
                              <UtensilsCrossed className="w-4 h-4 mr-2" /> Mark Served
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>


          <TabsContent value="menu" className="space-y-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dishes.map((dish) => (
                <Card key={dish.id} className="bg-white/90 overflow-hidden flex flex-col h-full">
                  <div className="relative h-40 overflow-hidden shrink-0">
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
                  </div>
                  <CardContent className="p-4 flex-1 flex flex-col justify-between">
                    <div className="mb-4">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-display font-semibold text-lg leading-tight">{dish.name}</h3>
                        <span className="font-bold text-primary shrink-0 ml-2">₹{dish.price}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{dish.category}</p>
                    </div>
                    <Button
                      variant={dish.available ? "default" : "destructive"}
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => updateDish(dish.id, { available: !dish.available })}
                    >
                      {dish.available ? "Mark Unavailable" : "Mark Available"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs >
      </div >
    </div >
  );
}
