export interface Owner {
  idOwner: string;
  name: string;
  address: string;
  photo: string | null;
  birthday: Date;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface Property {
  idProperty: string;
  name: string;
  address: string;
  price: number;
  codeInternal: string;
  year: number;
  idOwner: string;
  createdAt: Date;
  updatedAt: Date | null;
  owner?: Owner;
  images?: PropertyImage[];
  traces?: PropertyTrace[];
  reservations?: Reservation[];
}

export interface PropertyImage {
  idPropertyImage: string;
  idProperty: string;
  file: string;
  enabled: boolean;
}

export interface PropertyTrace {
  idPropertyTrace: string;
  dateSale: Date;
  name: string;
  value: number;
  tax: number;
  idProperty: string;
}

export interface Reservation {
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
}
