const cron = require("node-cron");
const axios = require("axios");

const { BookingRepository } = require("../repositories");
const { Queue } = require("../config");
const { Enums } = require("../utils/common");

const bookingRepo = new BookingRepository();

function startReminderJob() {

    cron.schedule("*/5 * * * *", async () => {

        console.log("Checking flight reminders...");

        try {

            const bookings = await bookingRepo.getAll();

            const now = new Date();

            for (const booking of bookings) {

                if (
                    booking.status !== Enums.BOOKING_STATUS.BOOKED ||
                    booking.reminderSent
                ) {
                    continue;
                }

                const response = await axios.get(
                    `${process.env.FLIGHT_SERVICE}/api/v1/flights/${booking.flightId}`
                );

                const flight = response.data.data;

                const departure = new Date(flight.departureTime);

                const diff =
                    (departure.getTime() - now.getTime()) / (1000 * 60);

                // Between 119 and 120 minutes
                if (diff <= 120 && diff > 119) {

                    Queue.sendData({
                        recepientEmail: booking.userEmail,
                        subject: "Flight Reminder",
                        content: `Your flight ${flight.flightnumber} departs in 2 hours.`
                    });

                    booking.reminderSent = true;

                    await booking.save();

                    console.log(
                        `Reminder sent for booking ${booking.id}`
                    );
                }

            }

        } catch (err) {
            console.log(err.message);
        }

    });

}

module.exports = {
    startReminderJob
};