import { ReservationService } from '@/server/application/services/reservationService';
import { prisma } from '@/server/infrastructure/prisma';

jest.mock('@/server/infrastructure/prisma');

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('ReservationService', () => {
  let reservationService: ReservationService;

  beforeEach(() => {
    reservationService = new ReservationService();
    jest.clearAllMocks();
  });

  describe('getByPropertyId', () => {
    it('deberia retornar reservaciones de una propiedad', async () => {
      const mockReservations = [
        {
          idReservation: 'res-1',
          idProperty: 'property-123',
          guestName: 'Carlos Martinez',
          guestEmail: 'carlos@example.com',
          checkIn: new Date('2025-01-15'),
          checkOut: new Date('2025-01-20'),
          guests: 2,
          totalPrice: 2500000,
          status: 'confirmed',
          createdAt: new Date(),
        },
      ];

      (mockPrisma.property.count as jest.Mock).mockResolvedValue(1);
      (mockPrisma.reservation.findMany as jest.Mock).mockResolvedValue(mockReservations);

      const result = await reservationService.getByPropertyId('property-123');

      expect(result.isSuccess).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data![0].guestName).toBe('Carlos Martinez');
    });

    it('deberia retornar error si propiedad no existe', async () => {
      (mockPrisma.property.count as jest.Mock).mockResolvedValue(0);

      const result = await reservationService.getByPropertyId('id-inexistente');

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
    });
  });

  describe('create', () => {
    it('deberia crear reservacion correctamente', async () => {
      const mockProperty = {
        idProperty: 'property-123',
        name: 'Apartamento Poblado',
        price: 500000,
        address: 'Calle 10',
        codeInternal: 'APT-001',
        year: 2020,
        idOwner: 'owner-123',
        createdAt: new Date(),
        updatedAt: null,
        owner: { name: 'Juan' },
      };

      const createRequest = {
        guestName: 'Ana Lopez',
        guestEmail: 'ana@example.com',
        checkIn: '2025-02-01',
        checkOut: '2025-02-05',
        guests: 3,
      };

      (mockPrisma.property.findUnique as jest.Mock).mockResolvedValue(mockProperty);
      (mockPrisma.reservation.count as jest.Mock).mockResolvedValue(0);
      (mockPrisma.reservation.create as jest.Mock).mockResolvedValue({
        idReservation: 'new-res-id',
        idProperty: 'property-123',
        guestName: 'Ana Lopez',
        guestEmail: 'ana@example.com',
        checkIn: new Date('2025-02-01'),
        checkOut: new Date('2025-02-05'),
        guests: 3,
        totalPrice: 2000000,
        status: 'confirmed',
        createdAt: new Date(),
      });

      const result = await reservationService.create('property-123', createRequest);

      expect(result.isSuccess).toBe(true);
      expect(result.data!.guestName).toBe('Ana Lopez');
      expect(result.data!.status).toBe('confirmed');
    });

    it('deberia retornar error si hay conflicto de fechas', async () => {
      const mockProperty = {
        idProperty: 'property-123',
        price: 500000,
      };

      (mockPrisma.property.findUnique as jest.Mock).mockResolvedValue(mockProperty);
      (mockPrisma.reservation.count as jest.Mock).mockResolvedValue(1);

      const result = await reservationService.create('property-123', {
        guestName: 'Test User',
        guestEmail: 'test@example.com',
        checkIn: '2025-02-01',
        checkOut: '2025-02-05',
        guests: 2,
      });

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('DATE_CONFLICT');
    });

    it('deberia validar nombre de huesped requerido', async () => {
      const result = await reservationService.create('property-123', {
        guestName: '',
        guestEmail: 'test@example.com',
        checkIn: '2025-02-01',
        checkOut: '2025-02-05',
        guests: 2,
      });

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toContain('huesped');
    });

    it('deberia validar email valido', async () => {
      const result = await reservationService.create('property-123', {
        guestName: 'Test User',
        guestEmail: 'invalid-email',
        checkIn: '2025-02-01',
        checkOut: '2025-02-05',
        guests: 2,
      });

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toContain('email');
    });

    it('deberia validar fechas correctas', async () => {
      const result = await reservationService.create('property-123', {
        guestName: 'Test User',
        guestEmail: 'test@example.com',
        checkIn: '2025-02-10',
        checkOut: '2025-02-05',
        guests: 2,
      });

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toContain('fecha');
    });

    it('deberia validar minimo un huesped', async () => {
      const result = await reservationService.create('property-123', {
        guestName: 'Test User',
        guestEmail: 'test@example.com',
        checkIn: '2025-02-01',
        checkOut: '2025-02-05',
        guests: 0,
      });

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toContain('huesped');
    });
  });

  describe('cancel', () => {
    it('deberia cancelar reservacion correctamente', async () => {
      const mockReservation = {
        idReservation: 'res-123',
        idProperty: 'property-123',
        guestName: 'Test User',
        guestEmail: 'test@example.com',
        checkIn: new Date('2025-02-01'),
        checkOut: new Date('2025-02-05'),
        guests: 2,
        totalPrice: 1000000,
        status: 'confirmed',
        createdAt: new Date(),
      };

      (mockPrisma.reservation.findUnique as jest.Mock).mockResolvedValue(mockReservation);
      (mockPrisma.reservation.update as jest.Mock).mockResolvedValue({
        ...mockReservation,
        status: 'cancelled',
      });

      const result = await reservationService.cancel('res-123');

      expect(result.isSuccess).toBe(true);
      expect(mockPrisma.reservation.update).toHaveBeenCalledWith({
        where: { idReservation: 'res-123' },
        data: { status: 'cancelled' },
      });
    });

    it('deberia retornar error si reservacion no existe', async () => {
      (mockPrisma.reservation.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await reservationService.cancel('id-inexistente');

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
    });
  });
});
