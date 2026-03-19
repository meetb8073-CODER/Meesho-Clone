import { Link, useLocation } from "wouter";
import { Home, Grid, ShoppingCart, Package, User } from "lucide-react";
import { useCartStore } from "@/store/use-cart-store";
import { useAuthStore } from "@/store/use-auth-store";
import { useGetCart } from "@workspace/api-client-react";

export function BottomNav() {
  const [location] = useLocation();
  const { user } = useAuthStore();
  const guestCart = useCartStore(state => state.items);
  const { data: serverCart } = useGetCart({ query: { enabled: !!user } });
  
  const cartCount = user ? (serverCart?.itemCount || 0) : guestCart.reduce((acc, item) => acc + item.quantity, 0);

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Categories', path: '/products', icon: Grid },
    { name: 'Cart', path: '/cart', icon: ShoppingCart, badge: cartCount },
    { name: 'Orders', path: '/orders', icon: Package },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 w-full bg-background border-t border-border z-50 pb-safe">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = location === item.path || (item.path !== '/' && location.startsWith(item.path));
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.name} 
              href={item.path}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 relative ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <div className="relative">
                <Icon className={`h-6 w-6 transition-transform ${isActive ? 'scale-110' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
                {item.badge ? (
                  <span className="absolute -top-1 -right-1.5 bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'font-bold' : ''}`}>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
