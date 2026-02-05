import { useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, Clock, ChefHat, CheckCircle, UtensilsCrossed, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useStore, Order } from '@/lib/store';

const statusConfig = {
  pending: {
    label: 'Order Received',
    color: 'bg-yellow-500',
    icon: Clock,
    description: 'Your order has been received and is waiting to be prepared',
  },
  preparing: {
    label: 'Preparing',
    color: 'bg-blue-500',
    icon: ChefHat,
    description: 'Our chef is preparing your delicious food',
  },
  ready: {
    label: 'Ready to Serve',
    color: 'bg-green-500',
    icon: CheckCircle,
    description: 'Your food is ready and will be served shortly',
  },
  served: {
    label: 'Served',
    color: 'bg-gray-500',
    icon: UtensilsCrossed,
    description: 'Enjoy your meal!',
  },
};

export default function OrderStatus() {
  const { orders, customerInfo } = useStore();
  
  const [searchData, setSearchData] = useState({
    name: customerInfo?.name || '',
    phoneNumber: customerInfo?.phoneNumber || '',
    tableNumber: customerInfo?.tableNumber || '',
  });
  const [foundOrders, setFoundOrders] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = () => {
    const matching = orders.filter((order) => {
      const matchesName = !searchData.name || 
        order.customerName.toLowerCase().includes(searchData.name.toLowerCase());
      const matchesPhone = !searchData.phoneNumber || 
        order.phoneNumber.includes(searchData.phoneNumber);
      const matchesTable = !searchData.tableNumber || 
        order.tableNumber === searchData.tableNumber;
      
      return matchesName && matchesPhone && matchesTable;
    });
    
    setFoundOrders(matching.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
    setSearched(true);
  };

  const getStatusStep = (status: Order['status']) => {
    const steps = ['pending', 'preparing', 'ready', 'served'];
    return steps.indexOf(status);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <header className="sticky top-0 z-50 glass border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-display font-bold text-gradient">Track Your Order</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <Card className="mb-6 bg-white/90">
          <CardHeader>
            <CardTitle className="text-lg font-display">Find Your Order</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={searchData.name}
                onChange={(e) => setSearchData({ ...searchData, name: e.target.value })}
                data-testid="input-search-name"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                placeholder="Enter phone number"
                value={searchData.phoneNumber}
                onChange={(e) => setSearchData({ ...searchData, phoneNumber: e.target.value })}
                data-testid="input-search-phone"
              />
            </div>
            <div>
              <Label htmlFor="table">Table Number</Label>
              <Input
                id="table"
                placeholder="Enter table number"
                value={searchData.tableNumber}
                onChange={(e) => setSearchData({ ...searchData, tableNumber: e.target.value })}
                data-testid="input-search-table"
              />
            </div>
            <Button onClick={handleSearch} className="w-full gradient-primary" data-testid="button-search-order">
              <Search className="w-4 h-4 mr-2" /> Find Order
            </Button>
          </CardContent>
        </Card>

        {searched && foundOrders.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold mb-2">No Orders Found</h3>
            <p className="text-muted-foreground text-sm">
              Try adjusting your search criteria
            </p>
          </div>
        )}

        {foundOrders.map((order) => {
          const status = statusConfig[order.status];
          const StatusIcon = status.icon;
          const currentStep = getStatusStep(order.status);
          
          return (
            <Card key={order.id} className="mb-4 bg-white/90 overflow-hidden" data-testid={`order-card-${order.id}`}>
              <div className={`h-2 ${status.color}`} />
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="font-display">Order #{order.id}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Table {order.tableNumber} • {order.customerName}
                    </p>
                  </div>
                  <Badge className={`${status.color} text-white`}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {status.label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-4">
                  {['pending', 'preparing', 'ready', 'served'].map((step, idx) => {
                    const stepStatus = statusConfig[step as Order['status']];
                    const StepIcon = stepStatus.icon;
                    const isActive = idx <= currentStep;
                    const isCurrent = idx === currentStep;
                    
                    return (
                      <div key={step} className="flex flex-col items-center flex-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all
                          ${isCurrent ? `${stepStatus.color} text-white scale-110` : 
                            isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}
                        >
                          <StepIcon className="w-5 h-5" />
                        </div>
                        <span className={`text-xs mt-2 text-center
                          ${isCurrent ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
                        >
                          {stepStatus.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                
                <p className="text-center text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  {status.description}
                </p>
                
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Order Items:</h4>
                  {order.items.map((item, idx) => (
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
                </div>
                
                <div className="flex justify-between font-bold pt-2 border-t">
                  <span>Total</span>
                  <span className="text-primary">₹{order.totalAmount}</span>
                </div>
                
                <p className="text-xs text-muted-foreground text-center">
                  Ordered at {new Date(order.createdAt).toLocaleTimeString()}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
