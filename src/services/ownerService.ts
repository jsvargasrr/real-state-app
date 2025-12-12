import { api } from '@/lib/api';
import type { Owner, CreateOwnerRequest } from '@/types';

/**
 * ownerService
 *
 * Servicio responsable de gestionar todas las operaciones relacionadas con 
 * propietarios dentro de la aplicación. Proporciona un cliente uniforme para 
 * consultar, crear y actualizar propietarios en el backend.
 */
export const ownerService = {

  /**
   * Obtiene la lista completa de propietarios registrados en el sistema.
   *
   * @returns Arreglo de objetos Owner.
   */
  async list(): Promise<Owner[]> {
    return api.get('/owners');
  },

  /**
   * Obtiene la información de un propietario según su ID.
   *
   * @param id - Identificador único del propietario.
   * @returns Objeto Owner correspondiente al ID solicitado.
   */
  async getById(id: string): Promise<Owner> {
    return api.get(`/owners/${id}`);
  },

  /**
   * Crea un nuevo propietario.
   *
   * @param data - Datos requeridos para el registro del propietario.
   * @returns El propietario creado.
   */
  async create(data: CreateOwnerRequest): Promise<Owner> {
    return api.post('/owners', data);
  },

  /**
   * Actualiza parcialmente un propietario existente.
   *
   * @param id - Identificador del propietario.
   * @param data - Campos a modificar.
   * @returns El propietario actualizado.
   */
  async update(id: string, data: Partial<CreateOwnerRequest>): Promise<Owner> {
    return api.put(`/owners/${id}`, data);
  },
};
