const { StatusCodes } = require('http-status-codes');
const { BookingService } = require('../services');

async function createBooking(req, res) {
    try { 
        const { flightId, noOfSeats } = req.body;
    
        const idempotencyKey = req.headers['idempotency-key'];

        const response = await BookingService.createBooking({
            flightId,
            userId:req.user.id,
            userEmail:req.user.email,
            noOfSeats,
            idempotencyKey
        });

        return res.status(StatusCodes.OK).json({
            success: true,
            data: response,
            message: 'Booking created successfully'
        });

    } catch (error) {
        return res.status(error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            error: error.message
        });
    }
}

module.exports = {
    createBooking
};