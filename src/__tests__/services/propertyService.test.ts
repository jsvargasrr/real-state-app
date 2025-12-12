import { PropertyService } from '@/server/application/services/propertyService';
import { prisma } from '@/server/infrastructure/prisma';

jest.mock('@/server/infrastructure/prisma');

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('PropertyService', () => {
  let propertyService: PropertyService;

  beforeEach(() => {
    propertyService = new PropertyService();
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('deberia retornar lista paginada de propiedades', async () => {
      const mockProperties = [
        {
          idProperty: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Apartamento El Poblado',
          address: 'Calle 10 #43-65, El Poblado, Medellin',
          price: 850000000,
          codeInternal: 'APT-001',
          year: 2020,
          idOwner: 'owner-123',
          createdAt: new Date(),
          updatedAt: null,
          owner: { idOwner: 'owner-123', name: 'Juan Perez', address: '', photo: null, birthday: new Date(), createdAt: new Date(), updatedAt: null },
          images: [{ idPropertyImage: 'img-1', file: 'https://example.com/img1.jpg', enabled: true }],
        },
      ];

      (mockPrisma.property.findMany as jest.Mock).mockResolvedValue(mockProperties);
      (mockPrisma.property.count as jest.Mock).mockResolvedValue(1);

      const result = await propertyService.getAll({ page: 1, pageSize: 10 });

      expect(result.isSuccess).toBe(true);
      expect(result.data!.items).toHaveLength(1);
      expect(result.data!.totalCount).toBe(1);
      expect(result.data!.items[0].name).toBe('Apartamento El Poblado');
      expect(result.data!.items[0].price).toBe(850000000);
    });

    it('deberia aplicar filtros correctamente', async () => {
      (mockPrisma.property.findMany as jest.Mock).mockResolvedValue([]);
      (mockPrisma.property.count as jest.Mock).mockResolvedValue(0);

      const result = await propertyService.getAll({
        name: 'Apartamento',
        minPrice: 500000000,
        maxPrice: 1000000000,
        year: 2020,
      });

      expect(result.isSuccess).toBe(true);
      expect(result.data!.items).toHaveLength(0);
    });
  });

  describe('getById', () => {
    it('deberia retornar propiedad por ID con imagenes', async () => {
      const mockProperty = {
        idProperty: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Penthouse Laureles',
        address: 'Carrera 76 #32-10, Laureles, Medellin',
        price: 1200000000,
        codeInternal: 'PH-001',
        year: 2022,
        idOwner: 'owner-123',
        createdAt: new Date(),
        updatedAt: null,
        owner: { idOwner: 'owner-123', name: 'Maria Garcia', address: '', photo: null, birthday: new Date(), createdAt: new Date(), updatedAt: null },
        images: [
          { idPropertyImage: 'img-1', file: 'https://example.com/img1.jpg', enabled: true },
          { idPropertyImage: 'img-2', file: 'https://example.com/img2.jpg', enabled: true },
        ],
        traces: [],
      };

      (mockPrisma.property.findUnique as jest.Mock).mockResolvedValue(mockProperty);

      const result = await propertyService.getById('123e4567-e89b-12d3-a456-426614174000');

      expect(result.isSuccess).toBe(true);
      expect(result.data!.name).toBe('Penthouse Laureles');
      expect(result.data!.images).toHaveLength(2);
      expect(result.data!.ownerName).toBe('Maria Garcia');
    });

    it('deberia retornar error si propiedad no existe', async () => {
      (mockPrisma.property.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await propertyService.getById('id-inexistente');

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
    });
  });

  describe('create', () => {
    it('deberia crear propiedad correctamente', async () => {
      const createRequest = {
        name: 'Casa Envigado',
        address: 'Calle 30 Sur #43-21, Envigado',
        price: 650000000,
        codeInternal: 'CASA-001',
        year: 2018,
        idOwner: 'owner-123',
      };

      (mockPrisma.owner.count as jest.Mock).mockResolvedValue(1);
      (mockPrisma.property.count as jest.Mock).mockResolvedValue(0);
      (mockPrisma.property.create as jest.Mock).mockResolvedValue({
        ...createRequest,
        idProperty: 'new-property-id',
        createdAt: new Date(),
        updatedAt: null,
        price: createRequest.price,
        owner: { idOwner: 'owner-123', name: 'Juan Perez', address: '', photo: null, birthday: new Date(), createdAt: new Date(), updatedAt: null },
      });

      const result = await propertyService.create(createRequest);

      expect(result.isSuccess).toBe(true);
      expect(result.data!.name).toBe('Casa Envigado');
    });

    it('deberia retornar error si propietario no existe', async () => {
      const createRequest = {
        name: 'Casa Test',
        address: 'Direccion Test',
        price: 500000000,
        codeInternal: 'TEST-001',
        year: 2020,
        idOwner: 'owner-inexistente',
      };

      (mockPrisma.owner.count as jest.Mock).mockResolvedValue(0);

      const result = await propertyService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('OWNER_NOT_FOUND');
    });

    it('deberia retornar error si codigo interno ya existe', async () => {
      const createRequest = {
        name: 'Casa Test',
        address: 'Direccion Test',
        price: 500000000,
        codeInternal: 'DUPLICADO-001',
        year: 2020,
        idOwner: 'owner-123',
      };

      (mockPrisma.owner.count as jest.Mock).mockResolvedValue(1);
      (mockPrisma.property.count as jest.Mock).mockResolvedValue(1);

      const result = await propertyService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('DUPLICATE_CODE');
    });

    it('deberia validar nombre requerido', async () => {
      const createRequest = {
        name: '',
        address: 'Direccion',
        price: 500000000,
        codeInternal: 'TEST-001',
        year: 2020,
        idOwner: 'owner-123',
      };

      const result = await propertyService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toContain('nombre');
    });

    it('deberia validar precio no negativo', async () => {
      const createRequest = {
        name: 'Casa Test',
        address: 'Direccion',
        price: -100,
        codeInternal: 'TEST-001',
        year: 2020,
        idOwner: 'owner-123',
      };

      const result = await propertyService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toContain('precio');
    });

    it('deberia validar año en rango correcto', async () => {
      const createRequest = {
        name: 'Casa Test',
        address: 'Direccion',
        price: 500000000,
        codeInternal: 'TEST-001',
        year: 1700,
        idOwner: 'owner-123',
      };

      const result = await propertyService.create(createRequest);

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
      expect(result.error).toContain('año');
    });
  });

  describe('changePrice', () => {
    it('deberia cambiar precio y crear historial', async () => {
      const mockProperty = {
        idProperty: 'property-123',
        name: 'Apartamento Test',
        address: 'Direccion',
        price: 500000000,
        codeInternal: 'APT-001',
        year: 2020,
        idOwner: 'owner-123',
        createdAt: new Date(),
        updatedAt: null,
        owner: { idOwner: 'owner-123', name: 'Juan', address: '', photo: null, birthday: new Date(), createdAt: new Date(), updatedAt: null },
      };

      (mockPrisma.property.findUnique as jest.Mock).mockResolvedValue(mockProperty);
      (mockPrisma.propertyTrace.create as jest.Mock).mockResolvedValue({
        idPropertyTrace: 'trace-1',
        idProperty: 'property-123',
        dateSale: new Date(),
        name: 'Cambio de precio',
        value: 600000000,
        tax: 30000000,
      });
      (mockPrisma.property.update as jest.Mock).mockResolvedValue({
        ...mockProperty,
        price: 600000000,
        updatedAt: new Date(),
      });

      const result = await propertyService.changePrice('property-123', { newPrice: 600000000 });

      expect(result.isSuccess).toBe(true);
      expect(result.data!.price).toBe(600000000);
      expect(mockPrisma.propertyTrace.create).toHaveBeenCalled();
    });

    it('deberia retornar error si precio es negativo', async () => {
      const result = await propertyService.changePrice('property-123', { newPrice: -100 });

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('VALIDATION_ERROR');
    });

    it('deberia retornar error si propiedad no existe', async () => {
      (mockPrisma.property.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await propertyService.changePrice('id-inexistente', { newPrice: 600000000 });

      expect(result.isSuccess).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
    });
  });
});
