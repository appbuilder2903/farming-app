export type EquipmentCategory =
  | "tractor"
  | "harvester"
  | "irrigation"
  | "sprayer"
  | "thresher"
  | "other";

export interface RentalListing {
  id: string;
  ownerId: string;
  ownerName: string;
  equipmentName: string;
  category: EquipmentCategory;
  hourlyRate: number;
  dailyRate?: number;
  availableFrom: string; // ISO date
  availableTo: string; // ISO date
  locationLat: number;
  locationLng: number;
  locationName: string;
  description: string;
  imageUrl?: string;
  ownerContact: string;
  status: "available" | "booked" | "unavailable";
}

export interface RentalBooking {
  id: string;
  renterId: string;
  listingId: string;
  startTime: string; // ISO datetime
  endTime: string; // ISO datetime
  totalAmount: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  ownerContact: string;
  equipmentName: string;
}

export interface CreateListingForm {
  equipmentName: string;
  category: EquipmentCategory;
  hourlyRate: number;
  dailyRate?: number;
  availableFrom: string;
  availableTo: string;
  locationName: string;
  description: string;
  ownerContact: string;
}

export interface CreateBookingForm {
  listingId: string;
  startTime: string;
  endTime: string;
}
