'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Property } from '@/types';

interface PropertyCardProps {
  property: Property;
}

const defaultImages = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
];

export function PropertyCard({ property }: PropertyCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const images = property.images && property.images.length > 0
    ? property.images.filter(img => img.enabled).map(img => img.file)
    : [defaultImages[Math.abs(property.idProperty.charCodeAt(0)) % defaultImages.length]];

  const formatPrice = (price: number) => {
    if (price >= 1000000000) {
      return `$${(price / 1000000000).toFixed(1).replace('.0', '')} mil M`;
    }
    if (price >= 1000000) {
      return `$${(price / 1000000).toFixed(0)} M`;
    }
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Link href={`/properties/${property.idProperty}`} className="block no-underline text-inherit">
      <div 
        className="cursor-pointer group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative overflow-hidden rounded-2xl aspect-square">
          <img
            src={images[currentImageIndex]}
            alt={property.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          
          <button
            onClick={(e) => { e.preventDefault(); setIsLiked(!isLiked); }}
            className="absolute top-3 right-3 p-2 bg-transparent border-none cursor-pointer z-10"
          >
            <Heart 
              className="w-6 h-6 transition-all"
              style={{
                fill: isLiked ? '#FF385C' : 'rgba(0,0,0,0.3)',
                color: isLiked ? '#FF385C' : 'white',
              }} 
            />
          </button>

          {images.length > 1 && isHovered && (
            <>
              <button
                onClick={(e) => { e.preventDefault(); setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center border-none cursor-pointer shadow-lg z-10 hover:scale-110 transition-transform"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => { e.preventDefault(); setCurrentImageIndex((prev) => (prev + 1) % images.length); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center border-none cursor-pointer shadow-lg z-10 hover:scale-110 transition-transform"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.slice(0, 5).map((_, index) => (
                <div
                  key={index}
                  className={`rounded-full transition-all ${
                    index === currentImageIndex 
                      ? 'w-2 h-2 bg-white' 
                      : 'w-1.5 h-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
        
        <div className="pt-3 px-1">
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate flex-1 min-w-0">
              {property.name}
            </h3>
            <span className="text-xs sm:text-sm text-gray-500 flex-shrink-0">
              {property.year}
            </span>
          </div>
          
          <div className="flex items-center gap-1 text-gray-500 mt-1">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="text-xs sm:text-sm truncate">{property.address}</span>
          </div>

          <p className="mt-2">
            <span className="font-bold text-gray-900 text-sm sm:text-base">{formatPrice(property.price)}</span>
            <span className="text-xs text-gray-500 ml-1">COP</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
