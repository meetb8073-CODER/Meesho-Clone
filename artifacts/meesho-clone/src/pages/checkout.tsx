import { MainLayout } from "@/components/layout/MainLayout";
import { useAuthStore } from "@/store/use-auth-store";
import { useGetCart, useListAddresses, useCreateOrder, useClearCart } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { CheckCircle2, MapPin, CreditCard, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CheckoutPage() {
  const { user } = useAuthStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) setLocation('/auth');
  }, [user, setLocation]);

  const { data: cart } = useGetCart({ query: { enabled: !!user } });
  const { data: addresses } = useListAddresses({ query: { enabled: !!user } });
  const { mutate: placeOrder, isPending } = useCreateOrder();
  const { mutate: clearCart } = useClearCart();

  const [selectedAddress, setSelectedAddress] = useState<number>();
  const [paymentMethod, setPaymentMethod] = useState<any>('cod');
  const [step, setStep] = useState<1|2>(1); // 1: Address, 2: Payment
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedAddress) {
      const def = addresses.find(a => a.isDefault) || addresses[0];
      setSelectedAddress(def.id);
    }
  }, [addresses]);

  const handlePlaceOrder = () => {
    if (!selectedAddress) {
      toast({ title: "Select an address", variant: "destructive" });
      return;
    }
    
    placeOrder({
      data: { addressId: selectedAddress, paymentMethod }
    }, {
      onSuccess: () => {
        setOrderPlaced(true);
        clearCart();
        window.scrollTo(0,0);
      },
      onError: (err: any) => {
        toast({ title: "Failed to place order", description: err.message, variant: "destructive" });
      }
    });
  };

  if (!user) return null;

  if (orderPlaced) {
    return (
      <MainLayout hideNavs>
        <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 animate-bounce">
            <CheckCircle2 className="h-12 w-12" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold mb-4 text-center">Order Placed Successfully!</h1>
          <p className="text-muted-foreground mb-8 text-center max-w-md">
            Thank you for shopping with Meesho. Your order is confirmed and will be shipped shortly.
          </p>
          <div className="flex gap-4">
            <button onClick={() => setLocation('/orders')} className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-lg">
              View Order
            </button>
            <button onClick={() => setLocation('/')} className="bg-muted text-foreground px-6 py-3 rounded-xl font-bold hover:bg-muted/80 transition-colors">
              Continue Shopping
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">Cart is empty</h2>
          <button onClick={() => setLocation('/products')} className="text-primary hover:underline font-medium">Browse products</button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold font-display mb-6">Checkout</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-6">
            
            {/* Step 1: Address */}
            <div className={`bg-card border ${step === 1 ? 'border-primary ring-1 ring-primary/20' : 'border-border'} rounded-2xl p-5 sm:p-6 shadow-sm transition-all`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === 1 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>1</span>
                  Delivery Address
                </h2>
                {step === 2 && (
                  <button onClick={() => setStep(1)} className="text-primary text-sm font-bold hover:underline">Change</button>
                )}
              </div>
              
              {step === 1 && (
                <div className="space-y-4 animate-in fade-in">
                  {addresses && addresses.length > 0 ? (
                    <div className="space-y-3">
                      {addresses.map(addr => (
                        <label key={addr.id} className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${selectedAddress === addr.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}>
                          <input 
                            type="radio" 
                            name="address" 
                            checked={selectedAddress === addr.id}
                            onChange={() => setSelectedAddress(addr.id)}
                            className="mt-1 w-4 h-4 text-primary focus:ring-primary"
                          />
                          <div>
                            <div className="font-bold mb-1">{addr.name} <span className="font-normal text-muted-foreground ml-2">{addr.phone}</span></div>
                            <div className="text-sm text-muted-foreground leading-relaxed">
                              {addr.line1}, {addr.line2 ? addr.line2 + ', ' : ''}<br/>
                              {addr.city}, {addr.state} - {addr.pincode}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center p-6 bg-muted/50 rounded-xl border border-dashed border-border">
                      <MapPin className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground mb-4">No addresses found.</p>
                      <button onClick={() => setLocation('/profile')} className="text-primary font-bold hover:underline">Add Address in Profile</button>
                    </div>
                  )}
                  
                  <button 
                    disabled={!selectedAddress}
                    onClick={() => setStep(2)}
                    className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold mt-4 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all"
                  >
                    Deliver Here
                  </button>
                </div>
              )}
              {step === 2 && selectedAddress && (
                <div className="pl-8 text-sm text-muted-foreground">
                  {addresses?.find(a => a.id === selectedAddress)?.line1}, {addresses?.find(a => a.id === selectedAddress)?.city}
                </div>
              )}
            </div>

            {/* Step 2: Payment */}
            <div className={`bg-card border ${step === 2 ? 'border-primary ring-1 ring-primary/20' : 'border-border'} rounded-2xl p-5 sm:p-6 shadow-sm transition-all`}>
              <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === 2 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>2</span>
                Payment Method
              </h2>
              
              {step === 2 && (
                <div className="space-y-3 animate-in fade-in pl-8">
                  <label className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center gap-3 font-semibold">
                      <input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-4 h-4 text-primary" />
                      Cash on Delivery
                    </div>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">Standard</span>
                  </label>
                  <label className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-border opacity-70'}`}>
                    <div className="flex items-center gap-3 font-semibold">
                      <input type="radio" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="w-4 h-4 text-primary" />
                      UPI (GPay, PhonePe)
                    </div>
                  </label>
                  <label className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-border opacity-70'}`}>
                    <div className="flex items-center gap-3 font-semibold">
                      <input type="radio" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="w-4 h-4 text-primary" />
                      Credit / Debit Card
                    </div>
                  </label>
                </div>
              )}
            </div>

          </div>

          {/* Summary Sidebar */}
          <div className="w-full lg:w-96 shrink-0">
            <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-sm sticky top-24">
              <h3 className="font-bold font-display text-lg border-b pb-4 mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4 text-sm max-h-40 overflow-y-auto pr-2">
                {cart.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between gap-4">
                    <span className="text-muted-foreground truncate">{item.quantity}x {item.productName}</span>
                    <span className="font-medium whitespace-nowrap">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 text-sm border-t border-border/50 pt-4 mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{cart.total}</span>
                </div>
                <div className="flex justify-between text-green-600 font-medium">
                  <span>Delivery</span>
                  <span>Free</span>
                </div>
                <div className="border-t border-border/50 pt-3 flex justify-between font-bold text-xl font-display">
                  <span>You Pay</span>
                  <span className="text-primary">₹{cart.total}</span>
                </div>
              </div>

              <button 
                onClick={handlePlaceOrder}
                disabled={step !== 2 || !selectedAddress || isPending}
                className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isPending ? "Processing..." : "Place Order"}
              </button>
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
