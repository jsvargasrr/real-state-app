import type { Owner, Property, PropertyImage, Reservation, PropertyTrace } from '../entities';

export interface PropertyFilter {
  name?: string;
  address?: string;
  minPrice?: number;
  maxPrice?: number;
  year?: number;
  ownerId?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface IOwnerRepository {
  getAll(): Promise<Owner[]>;
  getById(id: string): Promise<Owner | null>;
  create(owner: Omit<Owner, 'idOwner' | 'createdAt' | 'updatedAt'>): Promise<Owner>;
  exists(id: string): Promise<boolean>;
}

export interface IPropertyRepository {
  getById(id: string): Promise<Property | null>;
  getByIdWithImages(id: string): Promise<Property | null>;
  getAll(filter: PropertyFilter): Promise<PaginatedResult<Property>>;
  create(property: Omit<Property, 'idProperty' | 'createdAt' | 'updatedAt'>): Promise<Property>;
  update(id: string, property: Partial<Property>): Promise<Property>;
  exists(id: string): Promise<boolean>;
  codeInternalExists(code: string, excludeId?: string): Promise<boolean>;
}

export interface IPropertyImageRepository {
  create(image: Omit<PropertyImage, 'idPropertyImage'>): Promise<PropertyImage>;
  getByPropertyId(propertyId: string): Promise<PropertyImage[]>;
}

export interface IPropertyTraceRepository {
  create(trace: Omit<PropertyTrace, 'idPropertyTrace'>): Promise<PropertyTrace>;
  getByPropertyId(propertyId: string): Promise<PropertyTrace[]>;
}

export interface IReservationRepository {
  getByPropertyId(propertyId: string): Promise<Reservation[]>;
  getById(id: string): Promise<Reservation | null>;
  create(reservation: Omit<Reservation, 'idReservation' | 'createdAt'>): Promise<Reservation>;
  update(id: string, data: Partial<Reservation>): Promise<Reservation>;
  hasConflict(propertyId: string, checkIn: Date, checkOut: Date, excludeId?: string): Promise<boolean>;
}
