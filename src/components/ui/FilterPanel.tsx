'use client';

import { useState } from 'react';
import { Home, Building, Waves, Mountain, Trees, SlidersHorizontal, X } from 'lucide-react';
import type { PropertyFilter } from '@/types';

interface FilterPanelProps {
  onFilterChange: (filters: PropertyFilter) => void;
  initialFilters?: PropertyFilter;
}

const categories = [
  { id: 'all', label: 'Todas', icon: Home },
  { id: 'penthouse', label: 'Penthouse', icon: Building },
  { id: 'mansion', label: 'Mansiones', icon: Building },
  { id: 'beachfront', label: 'Frente al Mar', icon: Waves },
  { id: 'mountain', label: 'Montaña', icon: Mountain },
  { id: 'countryside', label: 'Campo', icon: Trees },
];

export function FilterPanel({ onFilterChange, initialFilters }: FilterPanelProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState({
    min: initialFilters?.minPrice || '',
    max: initialFilters?.maxPrice || '',
  });

  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    if (categoryId === 'all') {
      onFilterChange({});
    } else {
      onFilterChange({ name: categoryId });
    }
  };

  const handleApplyFilters = () => {
    onFilterChange({
      minPrice: priceRange.min ? Number(priceRange.min) : undefined,
      maxPrice: priceRange.max ? Number(priceRange.max) : undefined,
    });
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setPriceRange({ min: '', max: '' });
    onFilterChange({});
    setShowFilters(false);
  };

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((category) => {
          const Icon = category.icon;
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`flex flex-col items-center gap-2 px-3 sm:px-4 py-3 border-none bg-transparent cursor-pointer transition-all whitespace-nowrap flex-shrink-0 ${
                isActive 
                  ? 'opacity-100 border-b-2 border-gray-900' 
                  : 'opacity-60 border-b-2 border-transparent hover:opacity-80'
              }`}
            >
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
              <span className={`text-xs text-gray-600 ${isActive ? 'font-semibold' : 'font-normal'}`}>
                {category.label}
              </span>
            </button>
          );
        })}

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2.5 border rounded-xl cursor-pointer ml-auto flex-shrink-0 transition-all ${
            showFilters 
              ? 'bg-gray-900 text-white border-gray-900' 
              : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="text-sm font-medium hidden sm:inline">Filtros</span>
        </button>
      </div>

      {showFilters && (
        <div className="mt-4 p-4 sm:p-6 bg-white border border-gray-200 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Filtrar por precio</h3>
            <button 
              onClick={() => setShowFilters(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio Mínimo (COP)
              </label>
              <input
                type="number"
                value={priceRange.min}
                onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                placeholder="0"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-base outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio Máximo (COP)
              </label>
              <input
                type="number"
                value={priceRange.max}
                onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                placeholder="5.000.000.000"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-base outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all"
              />
            </div>
          </div>
          
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleClearFilters}
              className="flex-1 sm:flex-none px-6 py-3 bg-gray-100 text-gray-700 border-none rounded-xl font-semibold cursor-pointer hover:bg-gray-200 transition-colors"
            >
              Limpiar
            </button>
            <button
              onClick={handleApplyFilters}
              className="flex-1 sm:flex-none px-6 py-3 bg-[#FF385C] text-white border-none rounded-xl font-semibold cursor-pointer hover:bg-[#E31C5F] transition-colors"
            >
              Aplicar Filtros
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
