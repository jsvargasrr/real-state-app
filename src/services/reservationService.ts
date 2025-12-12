import { api } from '@/lib/api';
import type { Reservation, CreateReservationRequest } from '@/types';

/**
 * reservationService
 *
 * Servicio encargado de gestionar las operaciones relacionadas con
 * reservas de propiedades. Facilita la comunicación con la API REST
 * centralizando las peticiones y manteniendo tipado seguro con TypeScript.
 */
export const reservationService = {

  /**
   * Obtiene todas las reservas asociadas a una propiedad.
   *
   * @param propertyId - Identificador único de la propiedad.
   * @returns Lista de reservas activas.
   */
  async getByProperty(propertyId: string): Promise<Reservation[]> {
    return api.get(`/properties/${propertyId}/reservations`);
  },

  /**
   * Crea una nueva reserva para una propiedad.
   *
   * @param propertyId - Propiedad donde se va a registrar la reserva.
   * @param data - Datos requeridos para registrar la reserva.
   * @returns La reserva creada.
   */
  async create(propertyId: string, data: CreateReservationRequest): Promise<Reservation> {
    return api.post(`/properties/${propertyId}/reservations`, data);
  },

  /**
   * Cancela una reserva existente.
   *
   * @param propertyId - Propiedad asociada.
   * @param reservationId - Identificador de la reserva.
   */
  async cancel(propertyId: string, reservationId: string): Promise<void> {
    return api.delete(`/properties/${propertyId}/reservations/${reservationId}`);
  },
};
