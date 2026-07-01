const amqplib = require("amqplib");

let connection;
let channel;

async function connectQueue() {
    try {
        connection = await amqplib.connect("amqp://localhost");
        channel = await connection.createChannel();

        await channel.assertQueue("noti-queue");

        console.log("RabbitMQ Connected");
    } catch (error) {
        console.error("RabbitMQ Connection Error:", error);
        throw error;
    }
}

function sendData(data) {
    if (!channel) {
        throw new Error("RabbitMQ channel not initialized");
    }

    channel.sendToQueue(
        "noti-queue",
        Buffer.from(JSON.stringify(data))
    );
}

module.exports = {
    connectQueue,
    sendData
};