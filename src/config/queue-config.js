const amqplib = require('amqplib');

let channel,connection;
async function connectQueue() {
    try {
        connection = await amqplib.connect('amqp://localhost');
        channel = await connection.createChannel();
        await channel.assertQueue('noti-queue');
    } catch (error) {
         return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
}

async function sendData(data) {
    try {
        await channel.sendToQueue('noti-queue',Buffer.from(JSON.stringify(data)));

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
}

module.exports={
    connectQueue,
    sendData
}