import { api } from '@/lib/api';
import type { Property, PropertyFilter, PaginatedResult, CreatePropertyRequest } from '@/types';

/**
 * propertyService
 *
 * Servicio responsable de gestionar todas las operaciones relacionadas con
 * propiedades dentro de la aplicación. Provee un cliente tipado y uniforme
 * para interactuar con el backend, asegurando consistencia y desacoplamiento.
 */
export const propertyService = {

  /**
   * Lista propiedades aplicando filtros opcionales.
   *
   * @param filters - Filtros como precio, nombre, año, paginación, etc.
   * @returns Resultado paginado de propiedades.
   */
  async list(filters?: PropertyFilter): Promise<PaginatedResult<Property>> {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }

    const queryString = params.toString();
    return api.get(`/properties${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Obtiene los detalles completos de una propiedad.
   *
   * @param id - Identificador único de la propiedad.
   * @returns Objeto Property con imágenes, propietario y trazas.
   */
  async getById(id: string): Promise<Property> {
    return api.get(`/properties/${id}`);
  },

  /**
   * Crea una nueva propiedad.
   *
   * @param data - Información requerida para el registro de la propiedad.
   * @returns Propiedad creada.
   */
  async create(data: CreatePropertyRequest): Promise<Property> {
    return api.post('/properties', data);
  },

  /**
   * Actualiza parcialmente una propiedad existente.
   *
   * @param id - Identificador de la propiedad.
   * @param data - Campos a actualizar.
   * @returns Propiedad actualizada.
   */
  async update(id: string, data: Partial<CreatePropertyRequest>): Promise<Property> {
    return api.put(`/properties/${id}`, data);
  },

  /**
   * Cambia únicamente el precio de una propiedad.
   *
   * @param id - Identificador de la propiedad.
   * @param newPrice - Nuevo valor del precio.
   */
  async changePrice(id: string, newPrice: number): Promise<void> {
    return api.post(`/properties/${id}/price`, { newPrice });
  },

  /**
   * Agrega una imagen a una propiedad.
   *
   * @param id - Identificador de la propiedad.
   * @param imageUrl - URL de la imagen a registrar.
   */
  async addImage(id: string, imageUrl: string): Promise<void> {
    return api.post(`/properties/${id}/images`, { file: imageUrl });
  },
};
