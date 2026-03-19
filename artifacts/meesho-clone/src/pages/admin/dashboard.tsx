import { MainLayout } from "@/components/layout/MainLayout";
import { useAuthStore } from "@/store/use-auth-store";
import { useGetAdminDashboard, useListUsers } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Users, Package, ShoppingBag, IndianRupee, Shield } from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const [, setLocation] = useLocation();

  if (!user || user.role !== 'admin') {
    setLocation('/');
    return null;
  }

  const { data: dashboard, isLoading } = useGetAdminDashboard();
  const { data: usersData } = useListUsers({ query: { limit: 5 } });

  const StatCard = ({ title, value, icon: Icon, bg }: any) => (
    <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm flex items-center gap-4">
      <div className={`p-4 rounded-xl ${bg}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-muted-foreground text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold font-display">{value}</h3>
      </div>
    </div>
  );

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-indigo-600" />
          <h1 className="text-3xl font-bold font-display">Admin Control Panel</h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Platform Revenue" value={`₹${dashboard?.totalRevenue || 0}`} icon={IndianRupee} bg="bg-green-100 text-green-600" />
          <StatCard title="Total Users" value={dashboard?.totalUsers || 0} icon={Users} bg="bg-blue-100 text-blue-600" />
          <StatCard title="Total Products" value={dashboard?.totalProducts || 0} icon={Package} bg="bg-purple-100 text-purple-600" />
          <StatCard title="Total Orders" value={dashboard?.totalOrders || 0} icon={ShoppingBag} bg="bg-orange-100 text-orange-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Recent Users */}
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold font-display mb-4">Recent Users</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 rounded-lg">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">Name</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3 rounded-r-lg">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {usersData?.users?.slice(0,5).map(u => (
                    <tr key={u.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20">
                      <td className="px-4 py-4 font-medium">{u.name}<br/><span className="text-xs text-muted-foreground font-normal">{u.email}</span></td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' :
                          u.role === 'seller' ? 'bg-secondary/20 text-secondary' :
                          'bg-muted text-foreground'
                        }`}>{u.role}</span>
                      </td>
                      <td className="px-4 py-4 text-muted-foreground">{new Date(u.createdAt || Date.now()).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold font-display mb-4">Quick Links</h3>
            <div className="grid grid-cols-2 gap-4">
              <button className="p-4 border-2 border-muted hover:border-primary rounded-xl text-left transition-colors group">
                <Users className="h-6 w-6 text-muted-foreground group-hover:text-primary mb-2" />
                <div className="font-bold">Manage Users</div>
                <div className="text-xs text-muted-foreground mt-1">View and edit roles</div>
              </button>
              <button className="p-4 border-2 border-muted hover:border-primary rounded-xl text-left transition-colors group">
                <Package className="h-6 w-6 text-muted-foreground group-hover:text-primary mb-2" />
                <div className="font-bold">Products Queue</div>
                <div className="text-xs text-muted-foreground mt-1">Approve new listings</div>
              </button>
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
