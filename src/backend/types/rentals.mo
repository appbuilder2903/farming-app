import Common "common";

/// Equipment rental marketplace types.
module {
  /// Categories of agricultural equipment available for rent.
  public type EquipmentType = {
    #tractor;
    #harvester;
    #thresher;
    #pump;
    #seeder;
    #sprayer;
    #other;
  };

  /// Visibility / availability status of a listing.
  public type ListingStatus = { #active; #inactive };

  /// Booking lifecycle states.
  public type BookingStatus = { #pending; #confirmed; #completed; #cancelled };

  /// An equipment listing posted by an owner.
  public type RentalListing = {
    id            : Nat;
    ownerId       : Common.UserId;
    equipmentType : EquipmentType;
    /// Free-text specification (HP, make, model, capacity etc.).
    specs         : Text;
    hourlyRate    : Float;
    dailyRate     : Float;
    locationName  : Text;
    lat           : Float;
    lng           : Float;
    /// URLs of equipment photos.
    photos        : [Text];
    available     : Bool;
    status        : ListingStatus;
    /// Average star rating (0.0–5.0).
    rating        : Float;
    ownerContact  : Text;
    description   : Text;
    createdAt     : Common.Timestamp;
  };

  /// A booking made by a farmer for a listed piece of equipment.
  public type RentalBooking = {
    id            : Nat;
    listingId     : Nat;
    farmerId      : Common.UserId;
    startDate     : Text;   // YYYY-MM-DD
    endDate       : Text;   // YYYY-MM-DD
    totalHours    : Float;
    totalCost     : Float;
    paymentMethod : Text;
    status        : BookingStatus;
    ownerContact  : Text;
    createdAt     : Common.Timestamp;
  };

  /// Input for creating a new listing.
  public type CreateListingInput = {
    equipmentType : EquipmentType;
    specs         : Text;
    hourlyRate    : Float;
    dailyRate     : Float;
    locationName  : Text;
    lat           : Float;
    lng           : Float;
    photos        : [Text];
    ownerContact  : Text;
    description   : Text;
  };

  /// Input for making a booking.
  public type CreateBookingInput = {
    listingId     : Nat;
    startDate     : Text;
    endDate       : Text;
    totalHours    : Float;
    paymentMethod : Text;
  };
};
