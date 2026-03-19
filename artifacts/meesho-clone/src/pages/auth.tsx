import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { useAuthStore } from "@/store/use-auth-store";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, ArrowLeft } from "lucide-react";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuthStore();
  const { toast } = useToast();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<any>('buyer');

  const { mutate: login, isPending: loggingIn } = useLogin();
  const { mutate: register, isPending: registering } = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLogin) {
      login({ data: { email, password } }, {
        onSuccess: (res) => {
          setAuth(res.user, res.token);
          toast({ title: "Welcome back!" });
          if (res.user.role === 'seller') setLocation('/seller/dashboard');
          else if (res.user.role === 'admin') setLocation('/admin/dashboard');
          else setLocation('/');
        },
        onError: (err: any) => toast({ title: "Login failed", description: err.message, variant: "destructive" })
      });
    } else {
      register({ data: { name, email, password, role } }, {
        onSuccess: (res) => {
          setAuth(res.user, res.token);
          toast({ title: "Account created successfully!" });
          if (res.user.role === 'seller') setLocation('/seller/dashboard');
          else setLocation('/');
        },
        onError: (err: any) => toast({ title: "Registration failed", description: err.message, variant: "destructive" })
      });
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col md:flex-row">
      {/* Left side - Branding (hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-primary to-accent p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?q=80&w=2070&auto=format&fit=crop')] opacity-10 mix-blend-overlay bg-cover bg-center"></div>
        <Link href="/" className="z-10 bg-white/20 w-fit p-3 rounded-2xl backdrop-blur flex items-center gap-3 hover:bg-white/30 transition-colors cursor-pointer">
          <div className="bg-white text-primary p-2 rounded-xl">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">Meesho</span>
        </Link>
        <div className="z-10 mb-20">
          <h1 className="text-5xl font-display font-extrabold mb-6 leading-tight">Lowest Prices <br/>Best Quality</h1>
          <p className="text-xl font-medium opacity-90 max-w-md">Join millions of users shopping for fashion, home, and more at wholesale prices.</p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-20 relative">
        <Link href="/" className="md:hidden absolute top-6 left-6 text-muted-foreground flex items-center gap-1 font-medium"><ArrowLeft className="h-4 w-4"/> Back</Link>
        
        <div className="w-full max-w-md mx-auto">
          <div className="mb-10 text-center md:text-left">
            <h2 className="text-3xl font-display font-extrabold text-foreground mb-2">{isLogin ? 'Welcome back' : 'Create an account'}</h2>
            <p className="text-muted-foreground">{isLogin ? 'Enter your details to access your account' : 'Sign up to start shopping or selling'}</p>
          </div>

          <div className="flex p-1 bg-muted rounded-xl mb-8">
            <button 
              className={`flex-1 py-2.5 rounded-lg font-bold text-sm transition-all ${isLogin ? 'bg-card shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setIsLogin(true)}
            >
              Login
            </button>
            <button 
              className={`flex-1 py-2.5 rounded-lg font-bold text-sm transition-all ${!isLogin ? 'bg-card shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setIsLogin(false)}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-foreground">Full Name</label>
                <input 
                  type="text" 
                  value={name} onChange={e => setName(e.target.value)} 
                  required
                  className="w-full px-4 py-3 rounded-xl border-2 border-muted bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  placeholder="John Doe"
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Email Address</label>
              <input 
                type="email" 
                value={email} onChange={e => setEmail(e.target.value)} 
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-muted bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                placeholder="you@example.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Password</label>
              <input 
                type="password" 
                value={password} onChange={e => setPassword(e.target.value)} 
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-muted bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                placeholder="••••••••"
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold mb-3 text-foreground">I want to:</label>
                <div className="flex gap-4">
                  <label className={`flex-1 border-2 rounded-xl p-4 cursor-pointer transition-colors ${role === 'buyer' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'}`}>
                    <input type="radio" checked={role === 'buyer'} onChange={() => setRole('buyer')} className="hidden" />
                    <div className="font-bold text-center">Shop Products</div>
                  </label>
                  <label className={`flex-1 border-2 rounded-xl p-4 cursor-pointer transition-colors ${role === 'seller' ? 'border-secondary bg-secondary/5' : 'border-muted hover:border-secondary/30'}`}>
                    <input type="radio" checked={role === 'seller'} onChange={() => setRole('seller')} className="hidden" />
                    <div className="font-bold text-center">Sell Products</div>
                  </label>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loggingIn || registering}
              className="w-full bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all mt-4 disabled:opacity-50 disabled:transform-none"
            >
              {isLogin ? (loggingIn ? 'Logging in...' : 'Login') : (registering ? 'Creating...' : 'Create Account')}
            </button>
          </form>
          
          <p className="mt-8 text-center text-sm text-muted-foreground font-medium">
            By continuing, you agree to Meesho's <br/><a href="#" className="text-primary hover:underline">Terms of Use</a> and <a href="#" className="text-primary hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
}
