import { MainLayout } from "@/components/layout/MainLayout";
import { ProductCard } from "@/components/ProductCard";
import { useListProducts, useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowRight, Sparkles, TrendingUp, Zap } from "lucide-react";

export default function Home() {
  const { data: featuredData, isLoading: loadingFeatured } = useGetFeaturedProducts();
  const { data: productsData, isLoading: loadingProducts } = useListProducts({ query: { page: 1, limit: 12 } });
  const { data: categories, isLoading: loadingCategories } = useListCategories();

  // Fallback categories if API fails or returns empty
  const defaultCategories = [
    { id: 1, name: "Women's Ethnic", slug: "womens-ethnic", image: `${import.meta.env.BASE_URL}images/category-ethnic.png` },
    { id: 2, name: "Women's Western", slug: "womens-western", image: `${import.meta.env.BASE_URL}images/category-western.png` },
    { id: 3, name: "Jewellery", slug: "jewelry", image: `${import.meta.env.BASE_URL}images/category-jewelry.png` },
    { id: 4, name: "Home & Kitchen", slug: "home", image: `${import.meta.env.BASE_URL}images/category-home.png` },
  ];

  const displayCategories = categories && categories.length > 0 ? categories : defaultCategories;
  const products = productsData?.products || [];
  const featured = featuredData || products.slice(0, 4);

  return (
    <MainLayout>
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden mb-8 shadow-xl bg-gradient-to-r from-accent to-primary/20 aspect-[16/9] sm:aspect-[21/9] md:aspect-[3/1]">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-banner.png`} 
          alt="Mega Blockbuster Sale" 
          className="absolute inset-0 w-full h-full object-cover opacity-90 mix-blend-multiply"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent sm:bg-gradient-to-r sm:from-black/60 sm:to-transparent" />
        
        <div className="absolute inset-0 flex flex-col justify-end sm:justify-center p-6 sm:p-10 md:p-16 text-white">
          <div className="bg-primary text-primary-foreground text-xs sm:text-sm font-bold w-fit px-3 py-1 rounded-full mb-3 shadow-lg flex items-center gap-1">
            <Sparkles className="h-4 w-4" /> LOWEST PRICES
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-extrabold leading-tight mb-2 sm:mb-4 drop-shadow-lg">
            Mega Blockbuster <br/><span className="text-accent">Sale is Live!</span>
          </h1>
          <p className="text-sm sm:text-lg opacity-90 mb-4 sm:mb-8 max-w-md font-medium drop-shadow">
            Up to 80% off on 50 Lakh+ products. Free Delivery on all orders.
          </p>
          <Link href="/products" className="bg-white text-primary hover:bg-accent font-bold py-3 px-8 rounded-xl w-fit transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 text-sm sm:text-base">
            Shop Now
          </Link>
        </div>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-xl sm:text-2xl font-bold font-display flex items-center gap-2">
            Shop by Category
          </h2>
        </div>
        <div className="flex overflow-x-auto pb-4 gap-4 px-2 hide-scrollbar snap-x">
          {loadingCategories ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="min-w-[80px] sm:min-w-[100px] flex flex-col items-center gap-2 animate-pulse">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-muted"></div>
                <div className="w-16 h-3 bg-muted rounded"></div>
              </div>
            ))
          ) : (
            displayCategories.map((category) => (
              <Link key={category.id} href={`/products?categoryId=${category.id}`} className="group flex flex-col items-center gap-3 min-w-[84px] sm:min-w-[110px] snap-start">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-gradient-to-br from-primary/20 to-secondary/20 group-hover:from-primary group-hover:to-secondary transition-all duration-300">
                  <div className="w-full h-full rounded-full bg-card overflow-hidden shadow-sm">
                    <img 
                      src={category.imageUrl || (category as any).image || `https://picsum.photos/seed/${category.id}/200/200`} 
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </div>
                <span className="text-xs sm:text-sm font-medium text-center leading-tight group-hover:text-primary transition-colors">
                  {category.name}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Featured Products */}
      {featured.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6 px-2">
            <h2 className="text-2xl sm:text-3xl font-bold font-display flex items-center gap-2">
              <TrendingUp className="text-primary h-6 w-6" /> Trending Now
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featured.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div>
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="text-2xl sm:text-3xl font-bold font-display flex items-center gap-2">
            <Zap className="text-secondary h-6 w-6" /> Products For You
          </h2>
          <Link href="/products" className="text-sm font-bold text-primary hover:text-primary/80 flex items-center gap-1 bg-primary/10 px-4 py-2 rounded-full transition-colors">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        
        {loadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-border animate-pulse">
                <div className="aspect-[4/5] bg-muted"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-5 bg-muted rounded w-1/2"></div>
                  <div className="h-3 bg-muted rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
