
export enum UserRole {
  ADMIN = 'ADMIN',
  AGENT = 'AGENT',
  BUILDER = 'BUILDER',
  USER = 'USER'
}

export enum PropertyStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  type: 'Apartment' | 'Villa' | 'Commercial' | 'Plot';
  status: PropertyStatus;
  ownerId: string;
  ownerName: string;
  images: string[];
  bedrooms: number;
  bathrooms: number;
  area: number; // in sqft
  isNewConstruction: boolean;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  propertyId: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string;
}
