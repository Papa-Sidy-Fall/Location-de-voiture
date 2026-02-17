export type ListingStatus = 'pending' | 'approved' | 'rejected';

export interface ApiUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: 'admin' | 'user';
}

export interface AuthPayload {
  token: string;
  user: ApiUser;
}

export interface PropertyOwner {
  name: string;
  email: string;
  phone: string;
  avatar: string;
}

export interface ApiProperty {
  id: number;
  title: string;
  description: string;
  location: string;
  quartier: string;
  city: string;
  price: number;
  beds: number;
  baths: number;
  area: number;
  type: string;
  images: string[];
  features: string[];
  owner: PropertyOwner;
  status: ListingStatus;
  createdAt: string;
}

export interface PropertiesPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface PropertiesListPayload {
  items: ApiProperty[];
  pagination: PropertiesPagination;
}

export interface AdminStats {
  totalAnnonces: number;
  pending: number;
  approved: number;
  rejected: number;
  totalUsers: number;
  newToday: number;
}

export interface AdminListing {
  id: number;
  title: string;
  owner: string;
  email: string;
  phone: string;
  location: string;
  price: number;
  status: ListingStatus;
  date: string;
  type: string;
  image: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  annonces: number;
  status: string;
  joinDate: string;
}
