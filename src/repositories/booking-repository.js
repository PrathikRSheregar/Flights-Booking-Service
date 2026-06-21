const {StatusCode}=require('http-status-codes');
const db=require('../models');
const CrudRepository = require('./crud-repository');
class BookingRepository extends CrudRepository{
    constructor(){
        super(db.Booking);
    }
    async getByIdempotencyKey(key) {
        return this.model.findOne({
            where: { idempotencyKey: key }
        });
    }
}
module.exports = BookingRepository
