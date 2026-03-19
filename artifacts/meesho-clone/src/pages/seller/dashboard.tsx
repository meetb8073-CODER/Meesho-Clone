import { MainLayout } from "@/components/layout/MainLayout";
import { useAuthStore } from "@/store/use-auth-store";
import { useGetSellerDashboard, useListProducts, useCreateProduct } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Package, IndianRupee, TrendingUp, ShoppingBag, Plus, MoreVertical } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState } from "react";

export default function SellerDashboardPage() {
  const { user } = useAuthStore();
  const [, setLocation] = useLocation();

  if (!user || user.role !== 'seller') {
    setLocation('/');
    return null;
  }

  const { data: dashboard, isLoading } = useGetSellerDashboard();
  const { data: productsData } = useListProducts({ query: { sellerId: user.id, limit: 5 } });

  // Dummy data if API empty
  const mockChartData = [
    { month: 'Jan', revenue: 4000 },
    { month: 'Feb', revenue: 3000 },
    { month: 'Mar', revenue: 2000 },
    { month: 'Apr', revenue: 2780 },
    { month: 'May', revenue: 1890 },
    { month: 'Jun', revenue: 2390 },
    { month: 'Jul', revenue: 3490 },
  ];
  
  const chartData = dashboard?.monthlyRevenue && dashboard.monthlyRevenue.length > 0 
    ? dashboard.monthlyRevenue 
    : mockChartData;

  const StatCard = ({ title, value, icon: Icon, colorClass }: any) => (
    <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm relative overflow-hidden group">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 transition-transform group-hover:scale-150 ${colorClass}`}></div>
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-muted-foreground font-medium text-sm mb-1">{title}</p>
          <h3 className="text-3xl font-display font-bold text-foreground">{value}</h3>
        </div>
        <div className={`p-3 rounded-2xl ${colorClass.replace('bg-', 'bg-').replace('text-', 'text-').replace('opacity-10', 'bg-opacity-10')}`}>
          <Icon className={`h-6 w-6 ${colorClass.split(' ')[0].replace('bg-', 'text-')}`} />
        </div>
      </div>
    </div>
  );

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display">Seller Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome back, {user.name}!</p>
          </div>
          <button className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:-translate-y-0.5 transition-all">
            <Plus className="h-5 w-5" /> Add New Product
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard title="Total Revenue" value={`₹${dashboard?.totalRevenue || 0}`} icon={IndianRupee} colorClass="bg-green-500" />
          <StatCard title="Total Orders" value={dashboard?.totalOrders || 0} icon={ShoppingBag} colorClass="bg-primary" />
          <StatCard title="Pending Orders" value={dashboard?.pendingOrders || 0} icon={TrendingUp} colorClass="bg-orange-500" />
          <StatCard title="Active Products" value={dashboard?.totalProducts || 0} icon={Package} colorClass="bg-secondary" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Chart */}
          <div className="lg:col-span-2 bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xl font-bold font-display mb-6">Revenue Overview</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dx={-10} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [`₹${value}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Products */}
          <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold font-display">Your Products</h3>
              <button className="text-primary text-sm font-bold hover:underline">View All</button>
            </div>
            
            <div className="space-y-4 flex-1">
              {productsData?.products?.slice(0,5).map(product => (
                <div key={product.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-muted rounded-lg overflow-hidden shrink-0">
                    <img src={product.images?.[0] || `https://picsum.photos/seed/${product.id}/100/100`} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate">{product.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Stock: {product.stock} • ₹{product.price}</p>
                  </div>
                  <button className="p-2 text-muted-foreground hover:bg-muted rounded-lg">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {(!productsData?.products || productsData.products.length === 0) && (
                <div className="text-center py-10 text-muted-foreground text-sm">
                  No products added yet.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
