jest.mock('@/server/infrastructure/prisma', () => ({
  prisma: {
    owner: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
    },
    property: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    propertyImage: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    propertyTrace: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    reservation: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  },
}));
