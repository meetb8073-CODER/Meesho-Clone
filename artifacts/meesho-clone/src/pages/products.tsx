import { MainLayout } from "@/components/layout/MainLayout";
import { ProductCard } from "@/components/ProductCard";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { useState } from "react";
import { Filter, SlidersHorizontal, ChevronDown } from "lucide-react";
import { useLocation } from "wouter";

export default function ProductsPage() {
  const [search] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialCategory = searchParams.get('categoryId');

  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(initialCategory ? Number(initialCategory) : undefined);
  const [sort, setSort] = useState<any>('popular');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const { data: categories } = useListCategories();
  const { data: productsData, isLoading } = useListProducts({ 
    query: { 
      categoryId: selectedCategory,
      sort,
      page,
      limit: 20
    } 
  });

  const products = productsData?.products || [];

  return (
    <MainLayout>
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Mobile Filter Toggle */}
        <div className="md:hidden flex items-center justify-between bg-card p-4 rounded-xl border border-border/50 shadow-sm sticky top-16 z-30">
          <button 
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="flex items-center gap-2 font-medium"
          >
            <Filter className="h-4 w-4" /> Filters
          </button>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort:</span>
            <select 
              value={sort} 
              onChange={(e) => setSort(e.target.value)}
              className="text-sm font-medium bg-transparent border-none outline-none focus:ring-0 cursor-pointer"
            >
              <option value="popular">Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">New Arrivals</option>
            </select>
          </div>
        </div>

        {/* Sidebar Filters */}
        <aside className={`w-full md:w-64 shrink-0 ${showMobileFilters ? 'block' : 'hidden'} md:block`}>
          <div className="bg-card rounded-2xl p-5 border border-border/50 shadow-sm sticky top-24">
            <div className="flex items-center gap-2 font-bold font-display text-lg mb-4 border-b pb-4">
              <SlidersHorizontal className="h-5 w-5 text-primary" /> Filters
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3">Category</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input 
                    type="radio" 
                    name="category" 
                    checked={selectedCategory === undefined}
                    onChange={() => setSelectedCategory(undefined)}
                    className="text-primary focus:ring-primary h-4 w-4"
                  />
                  <span className="text-sm group-hover:text-primary transition-colors">All Categories</span>
                </label>
                {categories?.map(cat => (
                  <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="category" 
                      checked={selectedCategory === cat.id}
                      onChange={() => setSelectedCategory(cat.id)}
                      className="text-primary focus:ring-primary h-4 w-4"
                    />
                    <span className="text-sm group-hover:text-primary transition-colors">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Sort By</h3>
              <select 
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full p-2.5 rounded-lg border-2 border-muted bg-background text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="popular">Relevance</option>
                <option value="price_asc">Price (Low to High)</option>
                <option value="price_desc">Price (High to Low)</option>
                <option value="newest">New Arrivals</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="mb-4 hidden md:flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-bold font-display">
                {selectedCategory && categories ? categories.find(c => c.id === selectedCategory)?.name : 'All Products'}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">Showing {productsData?.total || 0} products</p>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {Array(12).fill(0).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden border border-border animate-pulse bg-card">
                  <div className="aspect-[4/5] bg-muted"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-5 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              
              {/* Pagination */}
              {productsData && productsData.totalPages > 1 && (
                <div className="flex justify-center mt-10 gap-2">
                  <button 
                    disabled={page === 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    className="px-4 py-2 border rounded-xl disabled:opacity-50 hover:bg-muted font-medium transition-colors"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 font-medium bg-primary text-primary-foreground rounded-xl">
                    {page} of {productsData.totalPages}
                  </span>
                  <button 
                    disabled={page === productsData.totalPages}
                    onClick={() => setPage(p => Math.min(productsData.totalPages, p + 1))}
                    className="px-4 py-2 border rounded-xl disabled:opacity-50 hover:bg-muted font-medium transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 bg-card rounded-2xl border border-border/50">
              <div className="w-20 h-20 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                <Search className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">No products found</h3>
              <p className="text-muted-foreground">Try changing your filters or searching for something else.</p>
              <button 
                onClick={() => { setSelectedCategory(undefined); setSort('popular'); }}
                className="mt-6 text-primary font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
