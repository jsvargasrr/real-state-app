'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Building, MapPin, DollarSign, Calendar, Tag, User, Plus, ChevronDown, AlertCircle } from 'lucide-react';
import { propertyService, ownerService } from '@/services';
import type { Owner, CreatePropertyRequest } from '@/types';

interface ValidationErrors {
  name?: string;
  address?: string;
  price?: string;
  codeInternal?: string;
  year?: string;
  idOwner?: string;
}

export default function CreatePropertyPage() {
  const router = useRouter();
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreatePropertyRequest>({
    name: '',
    address: '',
    price: 0,
    codeInternal: '',
    year: new Date().getFullYear(),
    idOwner: '',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadOwners();
  }, []);

  const loadOwners = async () => {
    try {
      const result = await ownerService.list();
      setOwners(result);
    } catch (error) {
      console.error('Error loading owners:', error);
    }
  };

  const validateField = (field: keyof CreatePropertyRequest, value: string | number): string => {
    switch (field) {
      case 'name':
        if (!value || String(value).trim() === '') return 'El nombre es obligatorio';
        if (String(value).length < 3) return 'El nombre debe tener al menos 3 caracteres';
        return '';
      case 'address':
        if (!value || String(value).trim() === '') return 'La dirección es obligatoria';
        if (String(value).length < 5) return 'La dirección debe tener al menos 5 caracteres';
        return '';
      case 'price':
        const priceNum = Number(value);
        if (!value || isNaN(priceNum) || priceNum <= 0) return 'El precio debe ser mayor a 0';
        if (priceNum < 1000000) return 'El precio mínimo es $1.000.000 COP';
        return '';
      case 'codeInternal':
        if (!value || String(value).trim() === '') return 'El código interno es obligatorio';
        return '';
      case 'year':
        const yearNum = Number(value);
        if (!value || isNaN(yearNum)) return 'El año es obligatorio';
        if (yearNum < 1900) return 'El año debe ser mayor a 1900';
        if (yearNum > new Date().getFullYear() + 5) return 'El año no puede ser tan futuro';
        return '';
      case 'idOwner':
        if (!value || String(value).trim() === '') return 'Debe seleccionar un propietario';
        return '';
      default:
        return '';
    }
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof CreatePropertyRequest>).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched({ name: true, address: true, price: true, codeInternal: true, year: true, idOwner: true });
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const property = await propertyService.create(formData);
      router.push(`/properties/${property.idProperty}`);
    } catch (error) {
      console.error('Error creating property:', error);
      alert('Error al crear la propiedad. Por favor verifica todos los campos e intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof CreatePropertyRequest, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (touched[field]) {
      const error = validateField(field, value);
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  const handleBlur = (field: keyof CreatePropertyRequest) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field]);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const getInputClassName = (field: keyof CreatePropertyRequest) => {
    const baseClass = "w-full px-4 py-3 border-2 rounded-xl text-base outline-none bg-white transition-all placeholder:text-gray-400";
    const hasError = touched[field] && errors[field];
    
    if (hasError) {
      return `${baseClass} border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20`;
    }
    return `${baseClass} border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20`;
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <Link 
        href="/" 
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 no-underline mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a propiedades
      </Link>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-lg">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-pink-50 rounded-xl flex items-center justify-center">
            <Building className="w-7 h-7 text-pink-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Nueva Propiedad</h1>
            <p className="text-gray-500">Agrega una nueva propiedad a tu portafolio</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Building className="w-4 h-4" />
                Nombre de la Propiedad <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                placeholder="Ej: Villa de Lujo Frente al Mar"
                className={getInputClassName('name')}
              />
              {touched.name && errors.name && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.name}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4" />
                Dirección <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                onBlur={() => handleBlur('address')}
                placeholder="Ej: Carrera 43A #7-50, El Poblado, Medellín"
                className={getInputClassName('address')}
              />
              {touched.address && errors.address && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.address}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="w-4 h-4" />
                Precio (COP) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.price || ''}
                onChange={(e) => handleChange('price', Number(e.target.value))}
                onBlur={() => handleBlur('price')}
                placeholder="Ej: 850000000"
                className={`${getInputClassName('price')} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                min="1"
              />
              {touched.price && errors.price && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.price}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Tag className="w-4 h-4" />
                Código Interno <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.codeInternal}
                onChange={(e) => handleChange('codeInternal', e.target.value.toUpperCase())}
                onBlur={() => handleBlur('codeInternal')}
                placeholder="Ej: MED-POB-001"
                className={getInputClassName('codeInternal')}
              />
              {touched.codeInternal && errors.codeInternal && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.codeInternal}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4" />
                Año de Construcción <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.year}
                onChange={(e) => handleChange('year', Number(e.target.value))}
                onBlur={() => handleBlur('year')}
                placeholder="Ej: 2023"
                className={`${getInputClassName('year')} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                min="1900"
                max={new Date().getFullYear() + 5}
              />
              {touched.year && errors.year && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.year}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4" />
                Propietario <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.idOwner}
                  onChange={(e) => handleChange('idOwner', e.target.value)}
                  onBlur={() => handleBlur('idOwner')}
                  className={`${getInputClassName('idOwner')} appearance-none cursor-pointer pr-10`}
                >
                  <option value="">Selecciona un propietario</option>
                  {owners.map((owner) => (
                    <option key={owner.idOwner} value={owner.idOwner}>
                      {owner.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
              {touched.idOwner && errors.idOwner && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.idOwner}
                </p>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
            <Link
              href="/"
              className="flex-1 py-3 px-6 border border-gray-200 rounded-xl text-center font-medium no-underline text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-6 bg-pink-500 text-white border-none rounded-xl font-semibold cursor-pointer hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {loading ? 'Creando...' : 'Crear Propiedad'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
