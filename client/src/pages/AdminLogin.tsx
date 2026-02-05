import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, Settings, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { loginAdmin, isAdminLoggedIn } = useStore();
  const { toast } = useToast();
  const [password, setPassword] = useState('');

  if (isAdminLoggedIn) {
    setLocation('/admin');
    return null;
  }

  const handleLogin = () => {
    if (loginAdmin(password)) {
      toast({ title: 'Welcome to Admin Dashboard' });
      setLocation('/admin');
    } else {
      toast({
        title: 'Invalid Password',
        description: 'Please enter the correct admin password',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-100 to-zinc-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/90">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="font-display text-2xl">Admin Login</CardTitle>
          <CardDescription>Enter password to access the admin dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="pl-10"
                data-testid="input-admin-password"
              />
            </div>
          </div>
          <Button onClick={handleLogin} className="w-full bg-slate-700 hover:bg-slate-800" data-testid="button-admin-login">
            Login to Admin
          </Button>
          <div className="text-center">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
              </Button>
            </Link>
          </div>
          <p className="text-xs text-center text-muted-foreground">
            Demo password: admin123
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
