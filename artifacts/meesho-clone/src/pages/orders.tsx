import { MainLayout } from "@/components/layout/MainLayout";
import { useAuthStore } from "@/store/use-auth-store";
import { useListOrders } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Package, ChevronRight } from "lucide-react";

export default function OrdersPage() {
  const { user } = useAuthStore();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation('/auth');
    return null;
  }

  const { data, isLoading } = useListOrders();
  const orders = data?.orders || [];

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'delivered': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': case 'returned': return 'bg-red-100 text-red-700 border-red-200';
      case 'shipped': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold font-display mb-6 sm:mb-8 flex items-center gap-3">
          <Package className="h-8 w-8 text-primary" /> My Orders
        </h1>

        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-2xl"></div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-card rounded-3xl p-12 text-center border border-border/50">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-bold mb-2">No orders found</h2>
            <p className="text-muted-foreground mb-6">You haven't placed any orders yet.</p>
            <Link href="/products" className="text-primary font-bold hover:underline">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {orders.map(order => (
              <div key={order.id} className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                {/* Header */}
                <div className="bg-muted/30 px-5 py-3 border-b border-border/50 flex flex-wrap justify-between items-center gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs">Order ID</span>
                    <span className="font-bold">#{order.id}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Date</span>
                    <span className="font-medium">{new Date(order.createdAt || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Total Amount</span>
                    <span className="font-bold text-primary">₹{order.total}</span>
                  </div>
                  <div>
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
                
                {/* Items */}
                <div className="p-5">
                  {order.items.map((item: any, idx: number) => (
                    <div key={item.id} className={`flex gap-4 ${idx !== 0 ? 'mt-4 pt-4 border-t border-border/50' : ''}`}>
                      <div className="w-16 h-20 bg-muted rounded-lg overflow-hidden shrink-0">
                        <img src={item.productImage || `https://picsum.photos/seed/${item.productId}/100/100`} alt={item.productName} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex justify-between">
                        <div>
                          <h4 className="font-semibold text-sm sm:text-base line-clamp-1">{item.productName}</h4>
                          <p className="text-xs text-muted-foreground mt-1">Size: {item.size || 'N/A'} | Qty: {item.quantity}</p>
                          <p className="text-sm font-bold mt-2">₹{item.price}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Footer action */}
                <div className="px-5 py-3 bg-muted/10 border-t border-border/50 flex justify-end">
                  <button className="text-primary font-bold text-sm flex items-center hover:underline">
                    Track Order <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
