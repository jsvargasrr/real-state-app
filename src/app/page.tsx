'use client';

import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { PropertyCard } from '@/components/ui/PropertyCard';
import { FilterPanel } from '@/components/ui/FilterPanel';
import { propertyService } from '@/services';
import type { Property, PropertyFilter, PaginatedResult } from '@/types';

const heroImage = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1920&q=80';

type PriceBand = 'any' | 'under500m' | '500m-1b' | 'over1b';

const PRICE_BANDS: Record<PriceBand, { minPrice?: number; maxPrice?: number; label: string }> = {
  any: { label: 'Cualquier precio' },
  under500m: { maxPrice: 500000000, label: 'Menos de $500M' },
  '500m-1b': { minPrice: 500000000, maxPrice: 1000000000, label: '$500M - $1.000M' },
  over1b: { minPrice: 1000000000, label: 'Más de $1.000M' },
};

export default function HomePage() {
  const [heroSearch, setHeroSearch] = useState('');
  const [priceBand, setPriceBand] = useState<PriceBand>('any');
  const [properties, setProperties] = useState<Property[]>([]);
  const [pagination, setPagination] = useState<PaginatedResult<Property> | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<PropertyFilter>({ pageSize: 12 });

  useEffect(() => {
    loadProperties();
  }, [filters]);

  const loadProperties = async () => {
    setLoading(true);
    try {
      const result = await propertyService.list(filters);
      setProperties(result.items);
      setPagination(result);
    } catch (error) {
      console.error('Error loading properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHeroSearch = () => {
    const priceFilters = PRICE_BANDS[priceBand];
    setFilters({
      name: heroSearch || undefined,
      minPrice: priceFilters.minPrice,
      maxPrice: priceFilters.maxPrice,
      pageSize: 12,
    });
    document.getElementById('properties-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFilterChange = (newFilters: PropertyFilter) => {
    setFilters({ ...newFilters, pageSize: 12 });
  };

  return (
    <div className="min-h-screen bg-white">
      <section 
        className="relative min-h-[50vh] md:min-h-[60vh] flex items-center justify-center px-4 py-12"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/50" />
        <div className="relative z-10 text-center text-white w-full max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-6 drop-shadow-lg px-2">
            Encuentra Tu Hogar Soñado
          </h1>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/90 mb-6 md:mb-8 drop-shadow px-4">
            Descubre propiedades excepcionales en las ubicaciones más deseadas
          </p>
          
          <div className="bg-white rounded-2xl md:rounded-full p-3 md:p-2 mx-2 md:mx-auto max-w-2xl shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="¿Dónde quieres vivir?"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl md:rounded-full border border-gray-200 md:border-none outline-none text-gray-800 text-base bg-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === 'Enter' && handleHeroSearch()}
                />
              </div>
              <div className="flex gap-2">
                <select 
                  value={priceBand}
                  onChange={(e) => setPriceBand(e.target.value as PriceBand)}
                  className="flex-1 md:flex-none px-4 py-3 rounded-xl md:rounded-full text-gray-700 outline-none bg-gray-100 border border-gray-200 md:border-none cursor-pointer text-sm md:text-base appearance-none bg-no-repeat bg-right pr-8"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundSize: '1.25rem', backgroundPosition: 'right 0.75rem center' }}
                >
                  {Object.entries(PRICE_BANDS).map(([key, { label }]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                <button 
                  className="bg-[#FF385C] text-white px-6 md:px-8 py-3 rounded-xl md:rounded-full font-semibold border-none cursor-pointer hover:bg-[#E31C5F] transition-colors text-sm md:text-base whitespace-nowrap flex-shrink-0"
                  onClick={handleHeroSearch}
                >
                  Buscar
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="properties-section" className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <FilterPanel onFilterChange={handleFilterChange} initialFilters={filters} />

        <div className="mb-6">
          <h2 className="text-xl md:text-2xl font-semibold text-gray-900">
            {pagination?.totalCount || 0} propiedades
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 aspect-square rounded-2xl" />
                <div className="pt-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-16 md:py-20">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 md:w-10 md:h-10 text-gray-400" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-2">
              No se encontraron propiedades
            </h3>
            <p className="text-gray-500 max-w-md mx-auto px-4">
              Intenta ajustar tus filtros o términos de búsqueda para encontrar lo que buscas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {properties.map((property) => (
              <PropertyCard key={property.idProperty} property={property} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
