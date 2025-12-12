import { propertyRepository, propertyImageRepository, propertyTraceRepository, ownerRepository } from '../../infrastructure/repositories';
import type { PropertyDto, PropertyImageDto, CreatePropertyRequest, UpdatePropertyRequest, ChangePriceRequest, AddPropertyImageRequest, PropertyFilterRequest, PaginatedResultDto, Result } from '../dtos';
import { success, failure } from '../dtos';

export class PropertyService {
  async getAll(filter: PropertyFilterRequest): Promise<Result<PaginatedResultDto<PropertyDto>>> {
    const result = await propertyRepository.getAll({
      name: filter.name,
      address: filter.address,
      minPrice: filter.minPrice,
      maxPrice: filter.maxPrice,
      year: filter.year,
      ownerId: filter.ownerId,
      page: filter.page || 1,
      pageSize: filter.pageSize || 10,
    });

    const dtos = result.items.map(p => this.mapToDto(p));
    return success({
      items: dtos,
      totalCount: result.totalCount,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
    });
  }

  async getById(id: string): Promise<Result<PropertyDto>> {
    const property = await propertyRepository.getByIdWithImages(id);
    if (!property) {
      return failure('Propiedad no encontrada', 'NOT_FOUND');
    }
    return success(this.mapToDto(property));
  }

  async create(request: CreatePropertyRequest): Promise<Result<PropertyDto>> {
    const validation = this.validateCreateRequest(request);
    if (!validation.isValid) {
      return failure(validation.error!, 'VALIDATION_ERROR');
    }

    const ownerExists = await ownerRepository.exists(request.idOwner);
    if (!ownerExists) {
      return failure('Propietario no encontrado', 'OWNER_NOT_FOUND');
    }

    const codeExists = await propertyRepository.codeInternalExists(request.codeInternal);
    if (codeExists) {
      return failure('El codigo interno ya existe', 'DUPLICATE_CODE');
    }

    const property = await propertyRepository.create({
      name: request.name,
      address: request.address,
      price: request.price,
      codeInternal: request.codeInternal,
      year: request.year,
      idOwner: request.idOwner,
    });

    return success(this.mapToDto(property));
  }

  async update(id: string, request: UpdatePropertyRequest): Promise<Result<PropertyDto>> {
    const exists = await propertyRepository.exists(id);
    if (!exists) {
      return failure('Propiedad no encontrada', 'NOT_FOUND');
    }

    const ownerExists = await ownerRepository.exists(request.idOwner);
    if (!ownerExists) {
      return failure('Propietario no encontrado', 'OWNER_NOT_FOUND');
    }

    const codeExists = await propertyRepository.codeInternalExists(request.codeInternal, id);
    if (codeExists) {
      return failure('El codigo interno ya existe', 'DUPLICATE_CODE');
    }

    const property = await propertyRepository.update(id, {
      name: request.name,
      address: request.address,
      codeInternal: request.codeInternal,
      year: request.year,
      idOwner: request.idOwner,
    });

    return success(this.mapToDto(property));
  }

  async changePrice(id: string, request: ChangePriceRequest): Promise<Result<PropertyDto>> {
    if (request.newPrice < 0) {
      return failure('El precio no puede ser negativo', 'VALIDATION_ERROR');
    }

    const property = await propertyRepository.getById(id);
    if (!property) {
      return failure('Propiedad no encontrada', 'NOT_FOUND');
    }

    const oldPrice = property.price;
    const tax = request.newPrice * 0.05;

    await propertyTraceRepository.create({
      idProperty: id,
      dateSale: new Date(),
      name: `Cambio de precio de $${oldPrice.toLocaleString()} a $${request.newPrice.toLocaleString()}`,
      value: request.newPrice,
      tax: tax,
    });

    const updated = await propertyRepository.update(id, { price: request.newPrice });
    return success(this.mapToDto(updated));
  }

  async addImage(id: string, request: AddPropertyImageRequest): Promise<Result<PropertyImageDto>> {
    if (!request.file || request.file.trim() === '') {
      return failure('La URL de la imagen es requerida', 'VALIDATION_ERROR');
    }

    const exists = await propertyRepository.exists(id);
    if (!exists) {
      return failure('Propiedad no encontrada', 'NOT_FOUND');
    }

    const image = await propertyImageRepository.create({
      idProperty: id,
      file: request.file,
      enabled: true,
    });

    return success({
      idPropertyImage: image.idPropertyImage,
      file: image.file,
      enabled: image.enabled,
    });
  }

  private validateCreateRequest(request: CreatePropertyRequest): { isValid: boolean; error?: string } {
    if (!request.name || request.name.trim() === '') {
      return { isValid: false, error: 'El nombre es requerido' };
    }
    if (request.name.length > 200) {
      return { isValid: false, error: 'El nombre no puede exceder 200 caracteres' };
    }
    if (!request.address || request.address.trim() === '') {
      return { isValid: false, error: 'La direccion es requerida' };
    }
    if (request.price < 0) {
      return { isValid: false, error: 'El precio no puede ser negativo' };
    }
    if (!request.codeInternal || request.codeInternal.trim() === '') {
      return { isValid: false, error: 'El codigo interno es requerido' };
    }
    if (request.year < 1800 || request.year > new Date().getFullYear()) {
      return { isValid: false, error: `El año debe estar entre 1800 y ${new Date().getFullYear()}` };
    }
    if (!request.idOwner) {
      return { isValid: false, error: 'El propietario es requerido' };
    }
    return { isValid: true };
  }

  private mapToDto(property: {
    idProperty: string;
    name: string;
    address: string;
    price: number;
    codeInternal: string;
    year: number;
    idOwner: string;
    createdAt: Date;
    updatedAt: Date | null;
    owner?: { name: string };
    images?: Array<{ idPropertyImage: string; file: string; enabled: boolean }>;
  }): PropertyDto {
    return {
      idProperty: property.idProperty,
      name: property.name,
      address: property.address,
      price: property.price,
      codeInternal: property.codeInternal,
      year: property.year,
      idOwner: property.idOwner,
      ownerName: property.owner?.name,
      createdAt: property.createdAt.toISOString(),
      updatedAt: property.updatedAt?.toISOString() || null,
      images: property.images?.map(img => ({
        idPropertyImage: img.idPropertyImage,
        file: img.file,
        enabled: img.enabled,
      })),
    };
  }
}

export const propertyService = new PropertyService();
