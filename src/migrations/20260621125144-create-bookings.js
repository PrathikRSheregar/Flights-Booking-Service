'use strict';
const { defaultValueSchemable } = require('sequelize/lib/utils');
/** @type {import('sequelize-cli').Migration} */
const {Enums}=require('../utils/common');
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Bookings', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      flightId: {
        type: Sequelize.INTEGER,
        allowNull:false
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull:false
      },
      status: {
        type: Sequelize.ENUM,
        values:Object.values(Enums.BOOKING_STATUS),
        allowNull:false,
        defaultValue:Enums.BOOKING_STATUS.INITIATED,
      },
      noOfSeats: {
        type: Sequelize.INTEGER,
        allowNull:false,
        defaultValue:1
      },
      totalcost: {
        type: Sequelize.INTEGER,
        allowNull:false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      idempotencyKey: {
      type: Sequelize.STRING,
      unique: true,
      allowNull: true
    },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Bookings');
  }
};