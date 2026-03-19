import { MainLayout } from "@/components/layout/MainLayout";
import { useAuthStore } from "@/store/use-auth-store";
import { useCartStore } from "@/store/use-cart-store";
import { useGetCart, useUpdateCartItem, useRemoveCartItem } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Trash2, Minus, Plus, ShoppingBag, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CartPage() {
  const { user } = useAuthStore();
  const guestCart = useCartStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: serverCart, isLoading, refetch } = useGetCart({ 
    query: { enabled: !!user } 
  });
  
  const { mutate: updateItem } = useUpdateCartItem({ onSuccess: () => refetch() });
  const { mutate: removeItem } = useRemoveCartItem({ onSuccess: () => refetch() });

  const isCartLoading = user ? isLoading : false;
  
  // Normalize cart data structure
  const cartItems = user ? (serverCart?.items || []) : guestCart.items;
  const total = user ? (serverCart?.total || 0) : guestCart.getTotal();
  const itemCount = user ? (serverCart?.itemCount || 0) : guestCart.items.reduce((acc, i) => acc + i.quantity, 0);

  const handleUpdateQty = (itemId: number, productId: number, currentQty: number, change: number) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;

    if (user) {
      updateItem({ itemId, data: { quantity: newQty } });
    } else {
      guestCart.updateQuantity(productId, newQty);
    }
  };

  const handleRemove = (itemId: number, productId: number) => {
    if (user) {
      removeItem({ itemId });
    } else {
      guestCart.removeItem(productId);
    }
    toast({ title: "Item removed from cart" });
  };

  const handleCheckout = () => {
    if (!user) {
      toast({ title: "Please login to proceed", description: "You need an account to place an order." });
      setLocation('/auth');
    } else {
      setLocation('/checkout');
    }
  };

  if (isCartLoading) {
    return <MainLayout><div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div></MainLayout>;
  }

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold font-display mb-6 sm:mb-8">Your Cart</h1>
        
        {cartItems.length === 0 ? (
          <div className="bg-card rounded-3xl p-10 sm:p-20 text-center border border-border/50 shadow-sm">
            <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
            <Link href="/products" className="bg-primary text-primary-foreground px-8 py-3.5 rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Cart Items */}
            <div className="flex-1 space-y-4">
              {cartItems.map((item: any) => {
                const img = item.productImage || item.image || `https://picsum.photos/seed/${item.productId}/200/200`;
                return (
                  <div key={item.id || item.productId} className="bg-card rounded-2xl p-4 sm:p-5 border border-border/50 shadow-sm flex gap-4 sm:gap-6 relative">
                    <div className="w-24 h-32 sm:w-32 sm:h-40 bg-muted rounded-xl overflow-hidden shrink-0">
                      <img src={img} alt={item.productName || item.name} className="w-full h-full object-cover" />
                    </div>
                    
                    <div className="flex flex-col flex-1 py-1">
                      <div className="flex justify-between items-start pr-8 sm:pr-0">
                        <Link href={`/products/${item.productId}`} className="font-semibold text-base sm:text-lg hover:text-primary transition-colors line-clamp-2 pr-4">
                          {item.productName || item.name}
                        </Link>
                        <button 
                          onClick={() => handleRemove(item.id, item.productId)}
                          className="absolute top-4 right-4 sm:static text-muted-foreground hover:text-destructive p-2 sm:p-0 hover:bg-destructive/10 sm:hover:bg-transparent rounded-lg transition-colors"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                      
                      <div className="text-xl font-display font-extrabold mt-2 mb-1">₹{item.price}</div>
                      
                      {item.size && <div className="text-sm text-muted-foreground mb-4">Size: <span className="font-medium text-foreground">{item.size}</span></div>}
                      
                      <div className="mt-auto flex items-center gap-4">
                        <div className="flex items-center border-2 border-muted rounded-xl bg-background overflow-hidden h-10 w-fit">
                          <button 
                            onClick={() => handleUpdateQty(item.id, item.productId, item.quantity, -1)}
                            className="px-3 h-full hover:bg-muted text-foreground transition-colors flex items-center justify-center"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-10 text-center font-semibold text-sm border-x-2 border-muted flex items-center justify-center h-full">
                            {item.quantity}
                          </span>
                          <button 
                            onClick={() => handleUpdateQty(item.id, item.productId, item.quantity, 1)}
                            className="px-3 h-full hover:bg-muted text-primary transition-colors flex items-center justify-center"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="w-full lg:w-96 shrink-0">
              <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-sm sticky top-24">
                <h3 className="text-xl font-bold font-display mb-6">Price Details</h3>
                
                <div className="space-y-4 text-sm mb-6">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Total Product Price ({itemCount} items)</span>
                    <span>₹{total}</span>
                  </div>
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>Delivery Charges</span>
                    <span>Free</span>
                  </div>
                  <div className="border-t border-border/50 pt-4 flex justify-between font-bold text-lg font-display">
                    <span>Order Total</span>
                    <span>₹{total}</span>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
                >
                  Continue to Checkout
                </button>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground">
                  <ShieldCheck className="h-5 w-5 text-green-600" /> Safe and Secure Payments
                </div>
              </div>
            </div>
            
          </div>
        )}
      </div>
    </MainLayout>
  );
}
