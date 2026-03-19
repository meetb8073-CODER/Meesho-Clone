import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, User as UserIcon, Heart, Menu, LogOut, Package, LayoutDashboard } from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { useCartStore } from "@/store/use-cart-store";
import { useGetCart } from "@workspace/api-client-react";
import { useState } from "react";

export function Navbar() {
  const [location] = useLocation();
  const { user, logout } = useAuthStore();
  const guestCart = useCartStore(state => state.items);
  const { data: serverCart } = useGetCart({ query: { enabled: !!user } });
  
  const cartCount = user ? (serverCart?.itemCount || 0) : guestCart.reduce((acc, item) => acc + item.quantity, 0);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo & Mobile Menu Toggle */}
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 -ml-2 text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
                <span className="font-display font-bold text-xl tracking-tight leading-none block">M</span>
              </div>
              <span className="font-display font-bold text-2xl tracking-tight hidden sm:block text-primary">Meesho</span>
            </Link>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden flex-1 md:flex items-center max-w-2xl px-8">
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Try Saree, Kurti or Search by Product Code"
                className="block w-full pl-10 pr-3 py-2.5 border-2 border-muted bg-muted/50 rounded-xl leading-5 placeholder-muted-foreground focus:outline-none focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-4">
            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-6 mr-4">
              <Link href="/products" className="text-sm font-medium hover:text-primary transition-colors">Categories</Link>
              {user?.role === 'seller' && (
                <Link href="/seller/dashboard" className="text-sm font-medium text-secondary hover:text-secondary/80 transition-colors">Seller Panel</Link>
              )}
              {user?.role === 'admin' && (
                <Link href="/admin/dashboard" className="text-sm font-medium text-secondary hover:text-secondary/80 transition-colors">Admin Panel</Link>
              )}
            </div>

            <Link href="/profile" className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-muted transition-colors group">
              <UserIcon className="h-6 w-6 text-foreground group-hover:text-primary transition-colors" />
              <span className="text-[10px] font-medium hidden sm:block mt-1">Profile</span>
            </Link>
            
            <Link href="/cart" className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-muted transition-colors group relative">
              <div className="relative">
                <ShoppingCart className="h-6 w-6 text-foreground group-hover:text-primary transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center border-2 border-background">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium hidden sm:block mt-1">Cart</span>
            </Link>
          </div>
        </div>

        {/* Search Bar - Mobile */}
        <div className="pb-3 md:hidden">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-muted-foreground" />
            </div>
            <input
              type="text"
              placeholder="Search products..."
              className="block w-full pl-9 pr-3 py-2 border-2 border-muted bg-muted/50 rounded-xl text-sm placeholder-muted-foreground focus:outline-none focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            />
          </div>
        </div>
      </div>
      
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-background md:hidden page-enter pt-16 px-4">
          <div className="flex flex-col gap-4">
            <Link href="/products" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-semibold py-3 border-b">All Categories</Link>
            {user ? (
              <>
                <Link href="/orders" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-lg font-medium py-3 border-b"><Package className="h-5 w-5"/> My Orders</Link>
                {user.role === 'seller' && (
                  <Link href="/seller/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-lg font-medium py-3 border-b text-secondary"><LayoutDashboard className="h-5 w-5"/> Seller Dashboard</Link>
                )}
                {user.role === 'admin' && (
                  <Link href="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-lg font-medium py-3 border-b text-secondary"><LayoutDashboard className="h-5 w-5"/> Admin Dashboard</Link>
                )}
                <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="flex items-center gap-3 text-lg font-medium py-3 text-destructive text-left"><LogOut className="h-5 w-5"/> Logout</button>
              </>
            ) : (
              <Link href="/auth" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 text-lg font-medium py-3 border-b"><UserIcon className="h-5 w-5"/> Login / Register</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
