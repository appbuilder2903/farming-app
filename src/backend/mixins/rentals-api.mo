import List "mo:core/List";
import RTypes "../types/rentals";
import RentalLib "../lib/rentals";

mixin (
  listings : List.List<RTypes.RentalListing>,
  bookings : List.List<RTypes.RentalBooking>,
  nextListingId : Nat,
  nextBookingId : Nat,
) {
  public shared ({ caller }) func createListing(
    input : RTypes.CreateListingInput
  ) : async { #ok : RTypes.RentalListing; #err : Text } {
    let listing = RentalLib.createListing(listings, nextListingId, caller, input);
    #ok(listing);
  };

  public query ({ caller }) func getMyListings() : async [RTypes.RentalListing] {
    RentalLib.listByOwner(listings, caller);
  };

  public query func getAllActiveListings() : async [RTypes.RentalListing] {
    RentalLib.listAllActive(listings);
  };

  public query func getListing(id : Nat) : async ?RTypes.RentalListing {
    RentalLib.getListing(listings, id);
  };

  public shared ({ caller }) func setListingStatus(
    id : Nat,
    status : RTypes.ListingStatus,
  ) : async Bool {
    RentalLib.updateListingStatus(listings, id, caller, status);
  };

  public shared ({ caller }) func createBooking(
    input : RTypes.CreateBookingInput
  ) : async { #ok : RTypes.RentalBooking; #err : Text } {
    RentalLib.createBooking(bookings, listings, nextBookingId, caller, input);
  };

  public query ({ caller }) func getMyBookings() : async [RTypes.RentalBooking] {
    RentalLib.listByRenter(bookings, caller);
  };

  public query func getBookingsByListing(listingId : Nat) : async [RTypes.RentalBooking] {
    RentalLib.listBookingsByListing(bookings, listingId);
  };

  public shared ({ caller }) func updateBookingStatus(
    bookingId : Nat,
    status : RTypes.BookingStatus,
  ) : async Bool {
    RentalLib.updateBookingStatus(bookings, listings, bookingId, caller, status);
  };
};
