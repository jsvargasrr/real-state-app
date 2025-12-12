export interface OwnerDto {
  idOwner: string;
  name: string;
  address: string;
  photo: string | null;
  birthday: string;
}

export interface CreateOwnerRequest {
  name: string;
  address: string;
  photo?: string | null;
  birthday: string;
}

export interface PropertyDto {
  idProperty: string;
  name: string;
  address: string;
  price: number;
  codeInternal: string;
  year: number;
  idOwner: string;
  ownerName?: string;
  createdAt: string;
  updatedAt?: string | null;
  images?: PropertyImageDto[];
}

export interface PropertyImageDto {
  idPropertyImage: string;
  file: string;
  enabled: boolean;
}

export interface CreatePropertyRequest {
  name: string;
  address: string;
  price: number;
  codeInternal: string;
  year: number;
  idOwner: string;
}

export interface UpdatePropertyRequest {
  name: string;
  address: string;
  codeInternal: string;
  year: number;
  idOwner: string;
}

export interface ChangePriceRequest {
  newPrice: number;
}

export interface AddPropertyImageRequest {
  file: string;
}

export interface PropertyFilterRequest {
  name?: string;
  address?: string;
  minPrice?: number;
  maxPrice?: number;
  year?: number;
  ownerId?: string;
  page?: number;
  pageSize?: number;
}

export interface ReservationDto {
  idReservation: string;
  idProperty: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: string;
  createdAt: string;
}

export interface CreateReservationRequest {
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export interface PaginatedResultDto<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface Result<T> {
  isSuccess: boolean;
  data?: T;
  error?: string;
  errorCode?: string;
}

export function success<T>(data: T): Result<T> {
  return { isSuccess: true, data };
}

export function failure<T>(error: string, errorCode: string): Result<T> {
  return { isSuccess: false, error, errorCode };
}
