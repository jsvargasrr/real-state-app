import { OwnerService } from '@/server/application/services/ownerService';
import { prisma } from '@/server/infrastructure/prisma';

jest.mock('@/server/infrastructure/prisma');

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('OwnerService', () => {
  let ownerService: OwnerService;

  beforeEach(() => {
    ownerService = new OwnerService();
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('deberia retornar lista de propietarios', async () => {
      const mockOwners = [
        {
          idOwner: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Juan Perez',
          address: 'Calle 10 #20-30, El Poblado',
          photo: null,
          birthday: new Date('1980-05-15'),
          createdAt: new Date(),
          updatedAt: null,
        },
      ];

      (mockPrisma.owner.findMany as jest.Mock).mockResolvedValue(mockOwners);

      const result = await ownerService.getAll();

      expect(result.isSuccess).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data![0].name).toBe('Juan Perez');
    });

    it('deberia retornar lista vacia si no hay propietarios', async () => {
      (mockPrisma.owner.findMany as jest.Mock).mockResolvedValue([]);

      const result = await ownerService.getAll();

      expect(result.isSuccess).toBe(true);
      expect(result.data).toHaveLength(0);
    });
  });

  describe('getById', () => {
    it('deberia retornar propietario por ID', async () => {
      const mockOwner = {
        idOwner: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Juan Perez',
        address: 'Calle 10 #20-30, El Poblado',
        photo: 'https://example.com/photo.jpg',
        birthday: new Date('1980-05-15'),
        createdAt: new Date(),
        updatedAt: null,
      };

      (mockPrisma.owner.findUnique as jest.Mock).mockResolvedValue(mockOwner);

      const result = await ownerService.getById('123e4567-e89b-12d3-a456-426614174000');

      expect(result.isSuccess).toBe(true);
      expect(result.data!.name).toBe('Juan Perez');
      expect(result.data!.photo).toBe('https://example.com/photo.jpg');
    });

    it('deberia retornar error si propietario no existe', async () => {
      (mockPrisma.owner.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await ownerService.getById('id-inexistente');

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
      expect(result.error).toBe('Propietario no encontrado');
    });
  });

  describe('create', () => {
    it('deberia crear propietario correctamente', async () => {
      const createRequest = {
        name: 'Maria Garcia',
        address: 'Carrera 45 #12-34, Laureles',
        photo: null,
        birthday: '1985-08-20',
      };

      const mockCreatedOwner = {
        idOwner: '123e4567-e89b-12d3-a456-426614174001',
        name: 'Maria Garcia',
        address: 'Carrera 45 #12-34, Laureles',
        photo: null,
        birthday: new Date('1985-08-20'),
        createdAt: new Date(),
        updatedAt: null,
      };

      (mockPrisma.owner.create as jest.Mock).mockResolvedValue(mockCreatedOwner);

      const result = await ownerService.create(createRequest);

      expect(result.isSuccess).toBe(true);
      expect(result.data!.name).toBe('Maria Garcia');
    });

    it('deberia retornar error si nombre esta vacio', async () => {
      const createRequest = {
        name: '',
        address: 'Carrera 45 #12-34',
        birthday: '1985-08-20',
      };

      const result = await ownerService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toBe('El nombre es requerido');
    });

    it('deberia retornar error si direccion esta vacia', async () => {
      const createRequest = {
        name: 'Juan Perez',
        address: '',
        birthday: '1985-08-20',
      };

      const result = await ownerService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toBe('La direccion es requerida');
    });

    it('deberia retornar error si fecha de nacimiento no se proporciona', async () => {
      const createRequest = {
        name: 'Juan Perez',
        address: 'Calle 10',
        birthday: '',
      };

      const result = await ownerService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
    });
  });
});
