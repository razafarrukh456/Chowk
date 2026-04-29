export type UserRole = 'worker' | 'client' | 'contractor';

export interface Location {
  lat: number;
  lng: number;
  address?: string;
  updatedAt: number;
}

export interface PaymentInfo {
  provider: 'JazzCash' | 'EasyPaisa' | 'Other';
  accountNumber: string;
  accountName: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  photoUrl?: string;
  bio?: string;
  skills?: string[];
  experienceYears?: number;
  hourlyRate?: number;
  rating: number;
  reviewCount: number;
  location?: Location;
  isOnline: boolean;
  paymentInfo?: PaymentInfo;
}

export interface Booking {
  id: string;
  clientId: string;
  workerId: string;
  status: 'pending' | 'negotiating' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  rate: number;
  description: string;
  startDate?: string;
  endDate?: string;
  createdAt: number;
  updatedAt: number;
  paymentStatus?: 'pending' | 'paid';
}

export interface JobRequest {
  id: string;
  clientId: string;
  title: string;
  description: string;
  category: string; // e.g. 'electrician', 'mason'
  budget: number;
  location: Location;
  createdAt: number;
  status: 'open' | 'closed';
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: number;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage?: string;
  updatedAt: number;
}

export interface Review {
  id: string;
  workerId: string;
  clientId: string;
  rating: number;
  comment: string;
  timestamp: number;
}
