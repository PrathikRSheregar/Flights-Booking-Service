const express = require('express');

const { ServerConfig, Queue } = require('./config');
const apiRoutes = require('./routes');
require('./jobs/cancel-booking');
const app = express();
const { startReminderJob } = require("./jobs/reminder-job");
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use('/api', apiRoutes);
startReminderJob();
app.listen(ServerConfig.PORT, async() => {
    console.log(`Successfully started the server on PORT : ${ServerConfig.PORT}`);
    await Queue.connectQueue();
});
