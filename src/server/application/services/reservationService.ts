import { reservationRepository, propertyRepository } from '../../infrastructure/repositories';
import type { ReservationDto, CreateReservationRequest, Result } from '../dtos';
import { success, failure } from '../dtos';

export class ReservationService {
  async getByPropertyId(propertyId: string): Promise<Result<ReservationDto[]>> {
    const exists = await propertyRepository.exists(propertyId);
    if (!exists) {
      return failure('Propiedad no encontrada', 'NOT_FOUND');
    }

    const reservations = await reservationRepository.getByPropertyId(propertyId);
    const dtos = reservations.map(r => this.mapToDto(r));
    return success(dtos);
  }

  async create(propertyId: string, request: CreateReservationRequest): Promise<Result<ReservationDto>> {
    const validation = this.validateRequest(request);
    if (!validation.isValid) {
      return failure(validation.error!, 'VALIDATION_ERROR');
    }

    const property = await propertyRepository.getById(propertyId);
    if (!property) {
      return failure('Propiedad no encontrada', 'NOT_FOUND');
    }

    const checkIn = new Date(request.checkIn);
    const checkOut = new Date(request.checkOut);

    const hasConflict = await reservationRepository.hasConflict(propertyId, checkIn, checkOut);
    if (hasConflict) {
      return failure('Las fechas seleccionadas no estan disponibles', 'DATE_CONFLICT');
    }

    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = property.price * nights;

    const reservation = await reservationRepository.create({
      idProperty: propertyId,
      guestName: request.guestName,
      guestEmail: request.guestEmail,
      checkIn: checkIn,
      checkOut: checkOut,
      guests: request.guests,
      totalPrice: totalPrice,
      status: 'confirmed',
    });

    return success(this.mapToDto(reservation));
  }

  async cancel(reservationId: string): Promise<Result<boolean>> {
    const reservation = await reservationRepository.getById(reservationId);
    if (!reservation) {
      return failure('Reservacion no encontrada', 'NOT_FOUND');
    }

    await reservationRepository.update(reservationId, { status: 'cancelled' });
    return success(true);
  }

  private validateRequest(request: CreateReservationRequest): { isValid: boolean; error?: string } {
    if (!request.guestName || request.guestName.trim() === '') {
      return { isValid: false, error: 'El nombre del huesped es requerido' };
    }
    if (!request.guestEmail || request.guestEmail.trim() === '') {
      return { isValid: false, error: 'El email del huesped es requerido' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.guestEmail)) {
      return { isValid: false, error: 'El email no es valido' };
    }
    if (!request.checkIn) {
      return { isValid: false, error: 'La fecha de entrada es requerida' };
    }
    if (!request.checkOut) {
      return { isValid: false, error: 'La fecha de salida es requerida' };
    }
    const checkIn = new Date(request.checkIn);
    const checkOut = new Date(request.checkOut);
    if (checkIn >= checkOut) {
      return { isValid: false, error: 'La fecha de salida debe ser posterior a la de entrada' };
    }
    if (request.guests < 1) {
      return { isValid: false, error: 'Debe haber al menos un huesped' };
    }
    return { isValid: true };
  }

  private mapToDto(reservation: {
    idReservation: string;
    idProperty: string;
    guestName: string;
    guestEmail: string;
    checkIn: Date;
    checkOut: Date;
    guests: number;
    totalPrice: number;
    status: string;
    createdAt: Date;
  }): ReservationDto {
    return {
      idReservation: reservation.idReservation,
      idProperty: reservation.idProperty,
      guestName: reservation.guestName,
      guestEmail: reservation.guestEmail,
      checkIn: reservation.checkIn.toISOString().split('T')[0],
      checkOut: reservation.checkOut.toISOString().split('T')[0],
      guests: reservation.guests,
      totalPrice: reservation.totalPrice,
      status: reservation.status,
      createdAt: reservation.createdAt.toISOString(),
    };
  }
}

export const reservationService = new ReservationService();
