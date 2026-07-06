const tbl = require("./TableName");
const Sequelize = require("sequelize");
const sequelize = require("../db/db-connection");

const StoreSupplier = sequelize.define(tbl.TBL_STORE_SUPPLIER, {
    id: {
        type: Sequelize.INTEGER(50),
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    supplierName: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    address: {
        type: Sequelize.TEXT,
        trim: true,
        allowNull: false
    },
    mobileNo: {
        type: Sequelize.STRING(20),
        trim: true,
        allowNull: false
    },
    gstNo: {
        type: Sequelize.STRING(20),
        trim: true,
        allowNull: false
    },
    ADDED_BY: {
        type: Sequelize.INTEGER(50),
        allowNull: true
    }
});

module.exports = StoreSupplier;