import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, ChefHat, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export default function KitchenLogin() {
  const [, setLocation] = useLocation();
  const { loginKitchen, isKitchenLoggedIn } = useStore();
  const { toast } = useToast();
  const [password, setPassword] = useState('');

  if (isKitchenLoggedIn) {
    setLocation('/kitchen');
    return null;
  }

  const handleLogin = () => {
    if (loginKitchen(password)) {
      toast({ title: 'Welcome to Kitchen Dashboard' });
      setLocation('/kitchen');
    } else {
      toast({
        title: 'Invalid Password',
        description: 'Please enter the correct kitchen password',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/90">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full gradient-success flex items-center justify-center">
            <ChefHat className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="font-display text-2xl">Kitchen Login</CardTitle>
          <CardDescription>Enter password to access the kitchen dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="Enter kitchen password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="pl-10"
                data-testid="input-kitchen-password"
              />
            </div>
          </div>
          <Button onClick={handleLogin} className="w-full gradient-success" data-testid="button-kitchen-login">
            Login to Kitchen
          </Button>
          <div className="text-center">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
              </Button>
            </Link>
          </div>
          <p className="text-xs text-center text-muted-foreground">
            Demo password: kitchen123
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
