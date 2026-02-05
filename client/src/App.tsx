import { Switch, Route } from "wouter";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import Menu from "@/pages/Menu";
import Cart from "@/pages/Cart";
import OrderStatus from "@/pages/OrderStatus";
import KitchenLogin from "@/pages/KitchenLogin";
import Kitchen from "@/pages/Kitchen";
import AdminLogin from "@/pages/AdminLogin";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/menu" component={Menu} />
      <Route path="/cart" component={Cart} />
      <Route path="/order-status" component={OrderStatus} />
      <Route path="/kitchen-login" component={KitchenLogin} />
      <Route path="/kitchen" component={Kitchen} />
      <Route path="/admin-login" component={AdminLogin} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { fetchDishes } = useStore();

  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
