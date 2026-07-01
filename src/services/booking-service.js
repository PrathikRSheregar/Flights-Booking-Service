const axios = require('axios');
const { Enums } = require('../utils/common');
const AppError = require('../utils/errors/App-error');
const { StatusCodes } = require('http-status-codes');
const { Queue } = require('../config');
const { BookingRepository } = require('../repositories');

const bookingrepo = new BookingRepository();

async function processBooking(booking, data) {

    switch (booking.status) {
        case Enums.BOOKING_STATUS.INITIATED:
            return await reserveSeats(booking, data);

        case Enums.BOOKING_STATUS.SEATS_RESERVED:
            return await processPayment(booking, data);

        case Enums.BOOKING_STATUS.BOOKED:
            return booking;

        case Enums.BOOKING_STATUS.CANCELLED:
            throw new Error('Booking cancelled');

        default:
            throw new Error('Invalid state');
    }
}

async function reserveSeats(booking, data) {
    console.log("Calling Flight Service");

    const flight = await axios.get(
        `${process.env.FLIGHT_SERVICE}/api/v1/flights/${booking.flightId}`
    );

    console.log("Flight fetched");
    const flightData = flight.data.data;

    await axios.patch(
        `${process.env.FLIGHT_SERVICE}/api/v1/flights/${booking.flightId}/seats`,
        {
            seats: booking.noOfSeats,
            dec: true
        }
    );

    booking.status = Enums.BOOKING_STATUS.SEATS_RESERVED;
    booking.totalcost = booking.noOfSeats * flightData.price;
    await booking.save();

    return await processBooking(booking, data);
}

async function processPayment(booking, data) {
    let paymentSuccessful = true;

    if (!paymentSuccessful) {
        await axios.patch(
            `${process.env.FLIGHT_SERVICE}/api/v1/flights/${booking.flightId}/seats`,
            {
                seats: booking.noOfSeats,
                dec: false
            }
        );

        booking.status = Enums.BOOKING_STATUS.CANCELLED;
        await booking.save();

        throw new Error('Payment failed');
    }

    booking.status = Enums.BOOKING_STATUS.BOOKED;
    await booking.save();

    console.log("Sending RabbitMQ message");

    Queue.sendData({
        recepientEmail: data.userEmail,
        subject: 'Flight Booked',
        content: `Your booking ${booking.id} is confirmed`
    });

    return booking;
}

async function createBooking(data) {

    let booking = await bookingrepo.getByIdempotencyKey(data.idempotencyKey);

    if (!booking) {
        booking = await bookingrepo.create({
            flightId: data.flightId,
            userId: data.userId,
            userEmail:data.userEmail,
            noOfSeats: data.noOfSeats,
            status: Enums.BOOKING_STATUS.INITIATED,
            idempotencyKey: data.idempotencyKey,
            totalcost: 0
        });
    }

    return await processBooking(booking, data);
}

module.exports = {
    processBooking,
    reserveSeats,
    processPayment,
    createBooking
};