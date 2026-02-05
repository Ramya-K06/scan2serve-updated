import { Link } from 'wouter';
import { UtensilsCrossed, ChefHat, Settings, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full gradient-primary mb-6 shadow-lg">
            <UtensilsCrossed className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gradient mb-4">
            Scan2Serve
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            Smart restaurant ordering system. Browse menu, place orders, and track your food in real-time.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <Link href="/menu">
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-primary/20 overflow-hidden" data-testid="link-menu">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <UtensilsCrossed className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-display font-semibold mb-2">View Menu</h2>
                <p className="text-muted-foreground text-sm">
                  Browse our delicious dishes and place your order
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/order-status">
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-primary/20 overflow-hidden" data-testid="link-order-status">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <ClipboardList className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-display font-semibold mb-2">Track Order</h2>
                <p className="text-muted-foreground text-sm">
                  Check the status of your current order
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/kitchen-login">
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-accent/20 overflow-hidden" data-testid="link-kitchen">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl gradient-success flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <ChefHat className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-display font-semibold mb-2">Kitchen</h2>
                <p className="text-muted-foreground text-sm">
                  Kitchen staff dashboard for order management
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin-login">
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-secondary/40 overflow-hidden" data-testid="link-admin">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Settings className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-display font-semibold mb-2">Admin</h2>
                <p className="text-muted-foreground text-sm">
                  Manage menu, view reports, and settings
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="text-center mt-12 text-sm text-muted-foreground">
          <p>© 2025 Scan2Serve. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
