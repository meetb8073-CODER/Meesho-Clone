import { Link } from "wouter";
import { Star, ShieldCheck } from "lucide-react";
import type { Product } from "@workspace/api-client-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  // Use placeholder if image is missing
  const mainImage = product.images?.[0] || `https://picsum.photos/seed/${product.id}/400/400`;
  
  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 h-full flex flex-col">
        
        {/* Image Container */}
        <div className="relative aspect-[4/5] bg-muted overflow-hidden">
          <img 
            src={mainImage} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {product.isFeatured && (
            <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full shadow-lg">
              Featured
            </div>
          )}
        </div>

        {/* Content Container */}
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold font-display text-foreground">₹{product.price}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice}</span>
            )}
            {product.discountPercent && product.discountPercent > 0 && (
              <span className="text-xs font-bold text-secondary">{product.discountPercent}% off</span>
            )}
          </div>

          <div className="mt-1 flex items-center text-xs text-muted-foreground bg-muted w-fit px-2 py-0.5 rounded text-[10px] font-medium">
            Free Delivery
          </div>

          <div className="mt-auto pt-3 flex items-center justify-between">
            <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded-md text-xs font-bold">
              <span>{product.rating?.toFixed(1) || "4.0"}</span>
              <Star className="h-3 w-3 fill-current" />
            </div>
            
            <div className="flex items-center gap-1 text-muted-foreground text-xs font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Trusted</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
