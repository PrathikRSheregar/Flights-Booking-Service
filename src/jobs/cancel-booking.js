const cron = require("node-cron");
const { Booking } = require("../models");
const { Op } = require("sequelize");

cron.schedule("* * * * *", async () => {
    console.log("Checking for expired bookings...");

    try {
        const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

        const bookings = await Booking.findAll({
            where: {
                status: "initiated",
                createdAt: {
                    [Op.lt]: tenMinutesAgo
                }
            }
        });

        for (const booking of bookings) {
            booking.status = "cancelled";
            await booking.save();

            console.log(`Booking ${booking.id} cancelled`);
        }

    } catch (err) {
        console.error(err);
    }
});