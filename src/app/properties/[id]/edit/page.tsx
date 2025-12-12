'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Building, MapPin, DollarSign, Calendar, Tag, User, Save, ChevronDown, AlertCircle } from 'lucide-react';
import { propertyService, ownerService } from '@/services';
import type { Owner, Property } from '@/types';

interface UpdatePropertyData {
  name: string;
  address: string;
  codeInternal: string;
  year: number;
  idOwner: string;
}

interface ValidationErrors {
  name?: string;
  address?: string;
  codeInternal?: string;
  year?: string;
  idOwner?: string;
}

export default function EditPropertyPage() {
  const params = useParams();
  const router = useRouter();
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [property, setProperty] = useState<Property | null>(null);
  const [formData, setFormData] = useState<UpdatePropertyData>({
    name: '',
    address: '',
    codeInternal: '',
    year: new Date().getFullYear(),
    idOwner: '',
  });
  const [newPrice, setNewPrice] = useState<number>(0);
  const [changingPrice, setChangingPrice] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [priceError, setPriceError] = useState<string>('');

  useEffect(() => {
    if (params.id) {
      loadData(params.id as string);
    }
  }, [params.id]);

  const loadData = async (id: string) => {
    setLoading(true);
    try {
      const [propertyResult, ownersResult] = await Promise.all([
        propertyService.getById(id),
        ownerService.list(),
      ]);
      setProperty(propertyResult);
      setOwners(ownersResult);
      setFormData({
        name: propertyResult.name,
        address: propertyResult.address,
        codeInternal: propertyResult.codeInternal,
        year: propertyResult.year,
        idOwner: propertyResult.idOwner,
      });
      setNewPrice(propertyResult.price);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateField = (field: keyof UpdatePropertyData, value: string | number): string => {
    switch (field) {
      case 'name':
        if (!value || String(value).trim() === '') return 'El nombre es obligatorio';
        if (String(value).length < 3) return 'El nombre debe tener al menos 3 caracteres';
        return '';
      case 'address':
        if (!value || String(value).trim() === '') return 'La dirección es obligatoria';
        if (String(value).length < 5) return 'La dirección debe tener al menos 5 caracteres';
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

    (Object.keys(formData) as Array<keyof UpdatePropertyData>).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched({ name: true, address: true, codeInternal: true, year: true, idOwner: true });
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      await propertyService.update(params.id as string, formData);
      router.push(`/properties/${params.id}`);
    } catch (error) {
      console.error('Error updating property:', error);
      alert('Error al actualizar la propiedad. Por favor intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const handlePriceChange = async () => {
    if (!property) return;
    
    if (!newPrice || newPrice <= 0) {
      setPriceError('El precio debe ser mayor a 0');
      return;
    }
    
    if (newPrice === property.price) {
      setPriceError('El precio es igual al actual');
      return;
    }

    setPriceError('');
    setChangingPrice(true);
    try {
      await propertyService.changePrice(params.id as string, newPrice);
      setProperty({ ...property, price: newPrice });
      alert('¡Precio actualizado exitosamente!');
    } catch (error) {
      console.error('Error changing price:', error);
      alert('Error al actualizar el precio. Por favor intenta de nuevo.');
    } finally {
      setChangingPrice(false);
    }
  };

  const handleChange = (field: keyof UpdatePropertyData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (touched[field]) {
      const error = validateField(field, value);
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  const handleBlur = (field: keyof UpdatePropertyData) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field]);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getInputClassName = (field: keyof UpdatePropertyData) => {
    const baseClass = "w-full px-4 py-3 border-2 rounded-xl text-base outline-none bg-white transition-all";
    const hasError = touched[field] && errors[field];
    
    if (hasError) {
      return `${baseClass} border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20`;
    }
    return `${baseClass} border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20`;
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <div className="h-96 bg-gray-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-3xl mx-auto p-4 md:p-8 text-center">
        <h1 className="text-2xl font-semibold mb-4">Propiedad no encontrada</h1>
        <Link href="/" className="text-pink-500 hover:text-pink-600">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <Link 
        href={`/properties/${params.id}`} 
        className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 no-underline mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a la propiedad
      </Link>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-lg mb-6">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-pink-50 rounded-xl flex items-center justify-center">
            <Building className="w-7 h-7 text-pink-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Editar Propiedad</h1>
            <p className="text-gray-500">Actualiza los detalles de la propiedad</p>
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
                <Tag className="w-4 h-4" />
                Código Interno <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.codeInternal}
                onChange={(e) => handleChange('codeInternal', e.target.value.toUpperCase())}
                onBlur={() => handleBlur('codeInternal')}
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

            <div className="md:col-span-2">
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
              href={`/properties/${params.id}`}
              className="flex-1 py-3 px-6 border border-gray-200 rounded-xl text-center font-medium no-underline text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 px-6 bg-pink-500 text-white border-none rounded-xl font-semibold cursor-pointer hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-lg">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Cambiar Precio</h2>
            <p className="text-gray-500 text-sm">Precio actual: {formatPrice(property.price)}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nuevo Precio (COP) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={newPrice}
              onChange={(e) => {
                setNewPrice(Number(e.target.value));
                setPriceError('');
              }}
              className={`w-full px-4 py-3 border-2 rounded-xl text-base outline-none bg-white transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                priceError ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
              }`}
              min="1"
            />
            {priceError && (
              <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {priceError}
              </p>
            )}
          </div>
          <button
            onClick={handlePriceChange}
            disabled={changingPrice}
            className="w-full sm:w-auto py-3 px-6 bg-amber-500 text-white border-none rounded-xl font-semibold cursor-pointer hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap mt-0 sm:mt-7"
          >
            {changingPrice ? 'Actualizando...' : 'Actualizar Precio'}
          </button>
        </div>
        <p className="mt-3 text-xs text-gray-400">
          Los cambios de precio se rastrean por separado y crean un historial.
        </p>
      </div>
    </div>
  );
}
