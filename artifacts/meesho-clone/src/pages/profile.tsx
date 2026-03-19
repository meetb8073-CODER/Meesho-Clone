import { MainLayout } from "@/components/layout/MainLayout";
import { useAuthStore } from "@/store/use-auth-store";
import { useGetUserProfile, useListAddresses } from "@workspace/api-client-react";
import { User as UserIcon, MapPin, LogOut, Settings } from "lucide-react";
import { useLocation } from "wouter";

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation('/auth');
    return null;
  }

  const { data: profile } = useGetUserProfile();
  const { data: addresses } = useListAddresses();
  const displayUser = profile || user;

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold font-display mb-6 sm:mb-8">My Account</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Sidebar / Info Card */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-card border border-border/50 rounded-3xl p-6 text-center shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-primary/20 to-accent"></div>
              <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-md mx-auto relative z-10 flex items-center justify-center text-primary text-3xl font-display font-bold uppercase">
                {displayUser.name.charAt(0)}
              </div>
              <h2 className="text-xl font-bold mt-4 mb-1">{displayUser.name}</h2>
              <p className="text-muted-foreground text-sm mb-4">{displayUser.email}</p>
              <div className="inline-block bg-muted px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-foreground">
                {displayUser.role} Account
              </div>
            </div>

            <div className="bg-card border border-border/50 rounded-2xl shadow-sm overflow-hidden">
              <button className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors border-b border-border/50 text-left">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Edit Profile</span>
              </button>
              <button className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors border-b border-border/50 text-left text-destructive" onClick={handleLogout}>
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Addresses */}
            <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold font-display flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" /> Saved Addresses
                </h3>
                <button className="text-sm font-bold text-primary hover:underline">+ Add New</button>
              </div>

              {addresses && addresses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map(addr => (
                    <div key={addr.id} className="border border-border rounded-xl p-4 relative group hover:border-primary/30 transition-colors">
                      {addr.isDefault && <span className="absolute top-3 right-3 bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded">DEFAULT</span>}
                      <h4 className="font-bold mb-1">{addr.name}</h4>
                      <p className="text-sm text-muted-foreground mb-2 leading-relaxed">
                        {addr.line1}<br/>
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                      <p className="text-sm font-medium mb-4">Ph: {addr.phone}</p>
                      <div className="flex gap-3">
                        <button className="text-xs font-bold text-primary hover:underline">Edit</button>
                        <button className="text-xs font-bold text-destructive hover:underline">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No saved addresses yet.
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold font-display flex items-center gap-2 mb-4">
                <Settings className="h-5 w-5 text-secondary" /> Account Settings
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-border rounded-xl">
                  <div>
                    <div className="font-medium">Notifications</div>
                    <div className="text-sm text-muted-foreground">Receive order updates and offers</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </MainLayout>
  );
}
