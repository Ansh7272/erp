const tbl = require("./TableName");
const Sequelize = require("sequelize");
const sequelize = require("../db/db-connection");

const StoreSupplierList = sequelize.define(tbl.TBL_STORE_SUPPLIER_LIST, {
    id: {
        type: Sequelize.INTEGER(50),
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    supplierName: {
        type: Sequelize.STRING(255),
        allowNull: false
    },
    address: {
        type: Sequelize.TEXT,
        allowNull: false
    },
    mobileNo: {
        type: Sequelize.STRING(255),
        allowNull: false
    },
    gstNo: {
        type: Sequelize.STRING(255),
        allowNull: false
    },
    addedBy: {
        type: Sequelize.INTEGER(50),
        allowNull: false
    },
    createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
    }
});

module.exports = StoreSupplierList;
