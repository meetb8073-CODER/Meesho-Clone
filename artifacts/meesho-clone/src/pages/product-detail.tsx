import { MainLayout } from "@/components/layout/MainLayout";
import { useGetProduct, useAddToCart, useListReviews } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { useState } from "react";
import { Star, ShieldCheck, Truck, ArrowRight, ShoppingCart, Check, User as UserIcon } from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { useCartStore } from "@/store/use-cart-store";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const productId = Number(params?.id);
  
  const { data: product, isLoading } = useGetProduct(productId);
  const { data: reviewsData } = useListReviews(productId);
  
  const { user } = useAuthStore();
  const guestAddItem = useCartStore(state => state.addItem);
  const { mutate: addToServerCart, isPending: addingToCart } = useAddToCart();
  const { toast } = useToast();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>();
  const [isAdded, setIsAdded] = useState(false);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="animate-pulse flex flex-col md:flex-row gap-8 mt-4">
          <div className="w-full md:w-1/2 aspect-[4/5] bg-muted rounded-2xl"></div>
          <div className="w-full md:w-1/2 space-y-4">
            <div className="h-8 bg-muted rounded w-3/4"></div>
            <div className="h-12 bg-muted rounded w-1/4"></div>
            <div className="h-32 bg-muted rounded w-full"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!product) {
    return <MainLayout><div className="text-center py-20 text-xl font-bold">Product not found</div></MainLayout>;
  }

  const images = product.images?.length ? product.images : [`https://picsum.photos/seed/${product.id}/600/800`];
  const reviews = reviewsData?.reviews || [];

  const handleAddToCart = () => {
    if (product.variants?.length && !selectedSize) {
      toast({ title: "Please select a size", variant: "destructive" });
      return;
    }

    if (user) {
      addToServerCart({
        data: {
          productId: product.id,
          quantity: 1,
          size: selectedSize
        }
      }, {
        onSuccess: () => {
          setIsAdded(true);
          toast({ title: "Added to cart successfully!" });
          setTimeout(() => setIsAdded(false), 2000);
        }
      });
    } else {
      guestAddItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: images[0],
        size: selectedSize
      });
      setIsAdded(true);
      toast({ title: "Added to cart successfully!" });
      setTimeout(() => setIsAdded(false), 2000);
    }
  };

  return (
    <MainLayout>
      <div className="flex flex-col lg:flex-row gap-8 bg-card rounded-3xl p-4 sm:p-8 shadow-sm border border-border/50">
        
        {/* Images Section */}
        <div className="w-full lg:w-[45%] flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible hide-scrollbar shrink-0">
            {images.map((img, idx) => (
              <button 
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'}`}
              >
                <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="flex-1 bg-muted rounded-2xl overflow-hidden relative">
            <img 
              src={images[selectedImage]} 
              alt={product.name} 
              className="w-full h-full object-cover object-top aspect-[4/5] sm:aspect-auto"
            />
            <button className="absolute top-4 right-4 p-3 bg-white/80 backdrop-blur rounded-full text-muted-foreground hover:text-primary transition-colors hover:scale-110">
              <Heart className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Info Section */}
        <div className="w-full lg:w-[55%] flex flex-col">
          <div className="mb-6">
            <h1 className="text-xl sm:text-3xl font-display font-semibold text-foreground leading-tight mb-2">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2.5 py-1 rounded-lg text-sm font-bold">
                <span>{product.rating?.toFixed(1) || "4.0"}</span>
                <Star className="h-4 w-4 fill-current" />
              </div>
              <span className="text-sm text-muted-foreground underline decoration-dotted cursor-pointer">
                {product.reviewCount || 0} Ratings
              </span>
            </div>

            <div className="flex items-end gap-3 mb-2">
              <span className="text-4xl font-display font-extrabold">₹{product.price}</span>
              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through mb-1">₹{product.originalPrice}</span>
              )}
              {product.discountPercent && (
                <span className="text-lg font-bold text-secondary mb-1">{product.discountPercent}% off</span>
              )}
            </div>
            <div className="bg-muted w-fit px-3 py-1 rounded-md text-xs font-medium text-foreground mb-6">
              Free Delivery
            </div>
          </div>

          {/* Sizes */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-8">
              <h3 className="font-semibold mb-3 flex items-center gap-2">Select Size</h3>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedSize(v.size)}
                    disabled={v.stock <= 0}
                    className={`min-w-[3rem] px-4 py-2 rounded-xl font-medium border-2 transition-all ${
                      v.stock <= 0 
                        ? 'opacity-40 cursor-not-allowed border-muted bg-muted line-through' 
                        : selectedSize === v.size
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-muted hover:border-primary/50'
                    }`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || product.stock <= 0}
              className={`flex-1 py-4 px-6 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg ${
                isAdded 
                  ? 'bg-green-500 text-white shadow-green-500/25' 
                  : 'bg-primary text-primary-foreground hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/25 active:translate-y-0'
              } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
            >
              {addingToCart ? "Adding..." : isAdded ? <><Check className="h-5 w-5"/> Added</> : <><ShoppingCart className="h-5 w-5"/> Add to Cart</>}
            </button>
          </div>

          {/* Product Details Box */}
          <div className="bg-muted/30 border border-border rounded-2xl p-5 mb-8">
            <h3 className="font-bold text-lg mb-4">Product Details</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-line mb-4 leading-relaxed">
              {product.description || "Beautiful product perfect for any occasion. Made with high quality materials for lasting comfort and style."}
            </p>
            {product.specifications && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 mt-4 pt-4 border-t border-border/50">
                {Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="flex gap-2 text-sm">
                    <span className="text-muted-foreground w-1/3">{key}:</span>
                    <span className="font-medium text-foreground">{val}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Seller Info */}
          {product.seller && (
            <div className="flex items-center justify-between bg-card border border-border rounded-2xl p-5 mb-8 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center text-secondary">
                  <UserIcon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground flex items-center gap-1">
                    {product.seller.name} <ShieldCheck className="h-4 w-4 text-blue-500" />
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1 bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-xs font-bold">
                      <span>{product.seller.rating || "4.1"}</span>
                      <Star className="h-3 w-3 fill-current" />
                    </div>
                    <span className="text-xs text-muted-foreground">{product.seller.totalSales} Followers</span>
                  </div>
                </div>
              </div>
              <button className="text-primary font-bold text-sm hover:bg-primary/5 px-4 py-2 rounded-xl transition-colors">
                View Shop
              </button>
            </div>
          )}

          {/* Delivery Info */}
          <div className="flex items-start gap-4 p-5 bg-card border border-border rounded-2xl mb-8">
            <Truck className="h-6 w-6 text-primary mt-1" />
            <div>
              <h4 className="font-bold mb-1">Check Delivery Options</h4>
              <p className="text-sm text-muted-foreground mb-3">Enter pincode to check delivery timeline</p>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Enter Pincode" 
                  className="px-4 py-2.5 border-2 border-muted rounded-xl text-sm w-40 focus:outline-none focus:border-primary"
                  maxLength={6}
                />
                <button className="bg-secondary text-secondary-foreground px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-secondary/90 transition-colors">
                  Check
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* Reviews Section */}
      <div className="mt-8 bg-card rounded-3xl p-6 sm:p-8 shadow-sm border border-border/50">
        <h2 className="text-2xl font-bold font-display mb-6">Product Ratings & Reviews</h2>
        
        <div className="flex flex-col md:flex-row gap-8 mb-8">
          <div className="flex items-center gap-6 p-6 border border-border rounded-2xl bg-muted/20">
            <div className="text-center">
              <div className="text-5xl font-display font-extrabold text-green-600 mb-1">{product.rating?.toFixed(1) || "4.0"}</div>
              <div className="flex items-center justify-center gap-1 text-green-600 mb-2">
                {[1,2,3,4,5].map(i => <Star key={i} className={`h-4 w-4 ${i <= 4 ? 'fill-current' : 'text-muted-foreground/30 fill-muted-foreground/30'}`} />)}
              </div>
              <div className="text-xs font-medium text-muted-foreground">{product.reviewCount || 0} Ratings</div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {reviews.length > 0 ? reviews.map(review => (
            <div key={review.id} className="border-b border-border/50 pb-6 last:border-0">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                  {review.userName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-sm">{review.userName}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex items-center gap-0.5 bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                      <span>{review.rating}</span>
                      <Star className="h-2.5 w-2.5 fill-current" />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{new Date(review.createdAt || Date.now()).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{review.content}</p>
            </div>
          )) : (
            <div className="text-center py-8 text-muted-foreground">
              No reviews yet. Be the first to review!
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
