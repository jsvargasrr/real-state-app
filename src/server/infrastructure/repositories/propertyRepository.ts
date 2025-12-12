import { prisma } from '../prisma';
import type { Property } from '../../domain/entities';
import type { IPropertyRepository, PropertyFilter, PaginatedResult } from '../../domain/interfaces';

export class PropertyRepository implements IPropertyRepository {
  async getById(id: string): Promise<Property | null> {
    const property = await prisma.properties.findUnique({
      where: { IdProperty: id },
      include: { Owners: true },
    });
    return property ? this.mapToEntity(property) : null;
  }

  async getByIdWithImages(id: string): Promise<Property | null> {
    const property = await prisma.properties.findUnique({
      where: { IdProperty: id },
      include: {
        Owners: true,
        PropertyImages: { where: { Enabled: true } },
        PropertyTraces: { orderBy: { DateSale: 'desc' } },
      },
    });
    return property ? this.mapToEntity(property) : null;
  }

  async getAll(filter: PropertyFilter): Promise<PaginatedResult<Property>> {
    const page = filter.page || 1;
    const pageSize = filter.pageSize || 10;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};

    if (filter.name) {
      where.Name = { contains: filter.name, mode: 'insensitive' };
    }
    if (filter.address) {
      where.Address = { contains: filter.address, mode: 'insensitive' };
    }
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      where.Price = {};
      if (filter.minPrice !== undefined) {
        (where.Price as Record<string, unknown>).gte = filter.minPrice;
      }
      if (filter.maxPrice !== undefined) {
        (where.Price as Record<string, unknown>).lte = filter.maxPrice;
      }
    }
    if (filter.year) {
      where.Year = filter.year;
    }
    if (filter.ownerId) {
      where.IdOwner = filter.ownerId;
    }

    const [properties, totalCount] = await Promise.all([
      prisma.properties.findMany({
        where,
        include: {
          Owners: true,
          PropertyImages: { where: { Enabled: true }, take: 5 },
        },
        skip,
        take: pageSize,
        orderBy: { CreatedAt: 'desc' },
      }),
      prisma.properties.count({ where }),
    ]);

    return {
      items: properties.map(p => this.mapToEntity(p)),
      totalCount,
      page,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    };
  }

  async create(data: Omit<Property, 'idProperty' | 'createdAt' | 'updatedAt'>): Promise<Property> {
    const property = await prisma.properties.create({
      data: {
        IdProperty: crypto.randomUUID(),
        Name: data.name,
        Address: data.address,
        Price: data.price,
        CodeInternal: data.codeInternal,
        Year: data.year,
        IdOwner: data.idOwner,
        CreatedAt: new Date(),
      },
      include: { Owners: true },
    });
    return this.mapToEntity(property);
  }

  async update(id: string, data: Partial<Property>): Promise<Property> {
    const updateData: Record<string, unknown> = { UpdatedAt: new Date() };
    if (data.name !== undefined) updateData.Name = data.name;
    if (data.address !== undefined) updateData.Address = data.address;
    if (data.price !== undefined) updateData.Price = data.price;
    if (data.codeInternal !== undefined) updateData.CodeInternal = data.codeInternal;
    if (data.year !== undefined) updateData.Year = data.year;
    if (data.idOwner !== undefined) updateData.IdOwner = data.idOwner;

    const property = await prisma.properties.update({
      where: { IdProperty: id },
      data: updateData,
      include: { Owners: true },
    });
    return this.mapToEntity(property);
  }

  async exists(id: string): Promise<boolean> {
    const count = await prisma.properties.count({
      where: { IdProperty: id },
    });
    return count > 0;
  }

  async codeInternalExists(code: string, excludeId?: string): Promise<boolean> {
    const where: Record<string, unknown> = { CodeInternal: code };
    if (excludeId) {
      where.IdProperty = { not: excludeId };
    }
    const count = await prisma.properties.count({ where });
    return count > 0;
  }

  private mapToEntity(data: {
    IdProperty: string;
    Name: string;
    Address: string;
    Price: unknown;
    CodeInternal: string;
    Year: number;
    IdOwner: string;
    CreatedAt: Date;
    UpdatedAt: Date | null;
    Owners?: { IdOwner: string; Name: string; Address: string; Photo: string | null; Birthday: Date; CreatedAt: Date; UpdatedAt: Date | null };
    PropertyImages?: Array<{ IdPropertyImage: string; File: string; Enabled: boolean }>;
    PropertyTraces?: Array<{ IdPropertyTrace: string; DateSale: Date; Name: string; Value: unknown; Tax: unknown }>;
  }): Property {
    return {
      idProperty: data.IdProperty,
      name: data.Name,
      address: data.Address,
      price: Number(data.Price),
      codeInternal: data.CodeInternal,
      year: data.Year,
      idOwner: data.IdOwner,
      createdAt: data.CreatedAt,
      updatedAt: data.UpdatedAt,
      owner: data.Owners ? {
        idOwner: data.Owners.IdOwner,
        name: data.Owners.Name,
        address: data.Owners.Address,
        photo: data.Owners.Photo,
        birthday: data.Owners.Birthday,
        createdAt: data.Owners.CreatedAt,
        updatedAt: data.Owners.UpdatedAt,
      } : undefined,
      images: data.PropertyImages?.map(img => ({
        idPropertyImage: img.IdPropertyImage,
        idProperty: data.IdProperty,
        file: img.File,
        enabled: img.Enabled,
      })),
      traces: data.PropertyTraces?.map(t => ({
        idPropertyTrace: t.IdPropertyTrace,
        dateSale: t.DateSale,
        name: t.Name,
        value: Number(t.Value),
        tax: Number(t.Tax),
        idProperty: data.IdProperty,
      })),
    };
  }
}

export const propertyRepository = new PropertyRepository();
