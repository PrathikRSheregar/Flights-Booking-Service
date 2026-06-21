const express = require('express');
const router = express.Router();
const { BookingController }=require('../../controllers');
const { bookingMiddleware,authMiddleware } = require('../../middlewares');
console.log('in main route');
router.post(
    '/',
    bookingMiddleware.validateBooking,
    authMiddleware.readHeader,
    BookingController.createBooking
)

module.exports = router;