import { prisma } from '../prisma';
import type { Reservation } from '../../domain/entities';
import type { IReservationRepository } from '../../domain/interfaces';

/**
 * ReservationRepository
 *
 * Implementación del repositorio de reservas utilizando Prisma ORM.
 * Gestiona la persistencia y consulta de reservas, aplicando reglas
 * de negocio como validación de traslapes.
 */
export class ReservationRepository implements IReservationRepository {

  /**
   * Obtiene todas las reservas asociadas a una propiedad específica,
   * ordenadas por fecha de entrada.
   *
   * @param propertyId - Identificador de la propiedad.
   * @returns Arreglo de reservas pertenecientes a la propiedad.
   */
  async getByPropertyId(propertyId: string): Promise<Reservation[]> {
    const reservations = await prisma.reservations.findMany({
      where: { IdProperty: propertyId },
      orderBy: { CheckIn: 'asc' },
    });
    return reservations.map(this.mapToEntity);
  }

  /**
   * Obtiene una reserva por su identificador único.
   *
   * @param id - ID de la reserva.
   * @returns Reserva encontrada o null si no existe.
   */
  async getById(id: string): Promise<Reservation | null> {
    const reservation = await prisma.reservations.findUnique({
      where: { IdReservation: id },
    });
    return reservation ? this.mapToEntity(reservation) : null;
  }

  /**
   * Crea una nueva reserva.
   *
   * @param data - Información necesaria para registrar la reserva.
   * @returns Reserva creada.
   */
  async create(
    data: Omit<Reservation, 'idReservation' | 'createdAt'>
  ): Promise<Reservation> {
    const reservation = await prisma.reservations.create({
      data: {
        IdReservation: crypto.randomUUID(),
        IdProperty: data.idProperty,
        GuestName: data.guestName,
        GuestEmail: data.guestEmail,
        CheckIn: data.checkIn,
        CheckOut: data.checkOut,
        Guests: data.guests,
        TotalPrice: data.totalPrice,
        Status: data.status,
      },
    });
    return this.mapToEntity(reservation);
  }

  /**
   * Actualiza parcialmente una reserva existente.
   *
   * @param id - ID de la reserva.
   * @param data - Campos a modificar.
   * @returns Reserva actualizada.
   */
  async update(id: string, data: Partial<Reservation>): Promise<Reservation> {
    const reservation = await prisma.reservations.update({
      where: { IdReservation: id },
      data: { Status: data.status },
    });
    return this.mapToEntity(reservation);
  }

  /**
   * Verifica si existe un conflicto entre una reserva y otras reservas activas
   * para la misma propiedad. Un conflicto ocurre cuando los rangos de fechas
   * se traslapan.
   *
   * @param propertyId - ID de la propiedad.
   * @param checkIn - Fecha de entrada.
   * @param checkOut - Fecha de salida.
   * @param excludeId - (Opcional) ID de reserva que debe excluirse de la validación.
   * @returns true si existe traslape, false si está disponible.
   */
  async hasConflict(
    propertyId: string,
    checkIn: Date,
    checkOut: Date,
    excludeId?: string
  ): Promise<boolean> {

    const where: Record<string, unknown> = {
      IdProperty: propertyId,
      Status: { not: 'cancelled' },
      OR: [
        {
          CheckIn: { lt: checkOut },
          CheckOut: { gt: checkIn },
        },
      ],
    };

    if (excludeId) {
      where.IdReservation = { not: excludeId };
    }

    const count = await prisma.reservations.count({ where });
    return count > 0;
  }

  /**
   * Transforma un registro de base de datos a la entidad de dominio.
   *
   * @param data - Registro recibido desde Prisma.
   * @returns Entidad Reservation con nombres consistentes para el dominio.
   */
  private mapToEntity(data: {
    IdReservation: string;
    IdProperty: string;
    GuestName: string;
    GuestEmail: string;
    CheckIn: Date;
    CheckOut: Date;
    Guests: number;
    TotalPrice: unknown;
    Status: string;
    CreatedAt: Date;
  }): Reservation {
    return {
      idReservation: data.IdReservation,
      idProperty: data.IdProperty,
      guestName: data.GuestName,
      guestEmail: data.GuestEmail,
      checkIn: data.CheckIn,
      checkOut: data.CheckOut,
      guests: data.Guests,
      totalPrice: Number(data.TotalPrice),
      status: data.Status,
      createdAt: data.CreatedAt,
    };
  }
}

export const reservationRepository = new ReservationRepository();
