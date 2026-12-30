// HostelHubb's cut, added on top of the owner-set base price for
// accommodation/hubclip bookings, and matched exactly by the backend's own
// PLATFORM_MARKUP_RATE (services/payments/paymentInitiationService.js) that
// computes what actually gets charged via Paystack. Kept as one shared
// constant instead of the literal 1.05 duplicated across screens — that
// duplication is exactly how PayNow.jsx ended up showing a raw price while
// every other screen showed the marked-up one, so a student saw one number
// then got charged a different, higher one.
export const PLATFORM_MARKUP_RATE = 1.05;

// Hubclip bookings carry their own rate: 2.5% on agent clips, 5% otherwise.
export const bookingFeeRate = (booking) => {
  const rate = Number(booking?.student_fee_rate);
  return booking?.type === "hubclip" && Number.isFinite(rate) && rate > 0 ? rate : PLATFORM_MARKUP_RATE - 1;
};

/** What the student pays for a room booking: the base price plus the fee. */
export const bookingTotal = (booking) =>
  Math.round(Number(booking?.payment_option || 0) * (1 + bookingFeeRate(booking)) * 100) / 100;

export const BOOKING_MESSAGES = {
  FIRST_TIME_SUCCESS: {
    title: '🎉 Booking Submitted!',
    message: "Your booking request has been sent! You can track it in your Bookings folder.",
  },
  BOOKING_SUCCESS: {
    title: 'Booking Submitted',
    message: 'Your booking has been made and is awaiting confirmation from the hostel manager. Check your Bookings folder for updates.',
  },
  BOOKING_ERROR: {
    title: 'Unable to Complete Booking',
    message: 'Something went wrong. Please try again or contact support if the issue persists.',
  },
  PAYMENT_ERROR: {
    title: 'Payment Issue',
    message: "We couldn't process your payment. Please try again.",
  },
};