import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import RTypes "../types/rentals";

module {
  public func createListing(
    listings : List.List<RTypes.RentalListing>,
    nextId   : Nat,
    caller   : Common.UserId,
    input    : RTypes.CreateListingInput,
  ) : RTypes.RentalListing {
    let listing : RTypes.RentalListing = {
      id            = nextId + listings.size();
      ownerId       = caller;
      equipmentType = input.equipmentType;
      specs         = input.specs;
      hourlyRate    = input.hourlyRate;
      dailyRate     = input.dailyRate;
      locationName  = input.locationName;
      lat           = input.lat;
      lng           = input.lng;
      photos        = input.photos;
      available     = true;
      status        = #active;
      rating        = 0.0;
      ownerContact  = input.ownerContact;
      description   = input.description;
      createdAt     = Time.now();
    };
    listings.add(listing);
    listing;
  };

  public func getListing(
    listings : List.List<RTypes.RentalListing>,
    id       : Nat,
  ) : ?RTypes.RentalListing {
    listings.find(func(l) { l.id == id });
  };

  public func listAllActive(
    listings : List.List<RTypes.RentalListing>,
  ) : [RTypes.RentalListing] {
    listings.filter(func(l) { l.status == #active }).toArray();
  };

  public func listByOwner(
    listings : List.List<RTypes.RentalListing>,
    ownerId  : Common.UserId,
  ) : [RTypes.RentalListing] {
    listings.filter(func(l) { l.ownerId == ownerId }).toArray();
  };

  public func updateListingStatus(
    listings : List.List<RTypes.RentalListing>,
    id       : Nat,
    caller   : Common.UserId,
    status   : RTypes.ListingStatus,
  ) : Bool {
    var updated = false;
    listings.mapInPlace(func(l) {
      if (l.id == id and l.ownerId == caller) {
        updated := true;
        { l with status; available = (status == #active) };
      } else { l };
    });
    updated;
  };

  public func createBooking(
    bookings : List.List<RTypes.RentalBooking>,
    listings : List.List<RTypes.RentalListing>,
    nextId   : Nat,
    caller   : Common.UserId,
    input    : RTypes.CreateBookingInput,
  ) : { #ok : RTypes.RentalBooking; #err : Text } {
    switch (listings.find(func(l) { l.id == input.listingId })) {
      case null { #err("Listing not found") };
      case (?listing) {
        if (listing.status != #active) {
          return #err("Listing is not available");
        };
        if (listing.ownerId == caller) {
          return #err("Cannot book your own listing");
        };
        let totalCost = listing.hourlyRate * input.totalHours;
        let booking : RTypes.RentalBooking = {
          id            = nextId + bookings.size();
          listingId     = input.listingId;
          farmerId      = caller;
          startDate     = input.startDate;
          endDate       = input.endDate;
          totalHours    = input.totalHours;
          totalCost;
          paymentMethod = input.paymentMethod;
          status        = #pending;
          ownerContact  = listing.ownerContact;
          createdAt     = Time.now();
        };
        bookings.add(booking);
        #ok(booking);
      };
    };
  };

  public func getBooking(
    bookings : List.List<RTypes.RentalBooking>,
    id       : Nat,
  ) : ?RTypes.RentalBooking {
    bookings.find(func(b) { b.id == id });
  };

  public func listByRenter(
    bookings : List.List<RTypes.RentalBooking>,
    renterId : Common.UserId,
  ) : [RTypes.RentalBooking] {
    bookings.filter(func(b) { b.farmerId == renterId }).toArray();
  };

  public func listBookingsByListing(
    bookings  : List.List<RTypes.RentalBooking>,
    listingId : Nat,
  ) : [RTypes.RentalBooking] {
    bookings.filter(func(b) { b.listingId == listingId }).toArray();
  };

  public func updateBookingStatus(
    bookings  : List.List<RTypes.RentalBooking>,
    listings  : List.List<RTypes.RentalListing>,
    bookingId : Nat,
    caller    : Common.UserId,
    status    : RTypes.BookingStatus,
  ) : Bool {
    let booking = bookings.find(func(b) { b.id == bookingId });
    switch (booking) {
      case null false;
      case (?b) {
        let isRenter = b.farmerId == caller;
        let isOwner  = switch (listings.find(func(l) { l.id == b.listingId })) {
          case (?l) l.ownerId == caller;
          case null false;
        };
        if (not isRenter and not isOwner) return false;
        var updated = false;
        bookings.mapInPlace(func(bk) {
          if (bk.id == bookingId) {
            updated := true;
            { bk with status };
          } else { bk };
        });
        updated;
      };
    };
  };
};
