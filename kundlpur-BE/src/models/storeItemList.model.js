const tbl = require("./TableName");
const Sequelize = require("sequelize");
const sequelize = require("../db/db-connection");

// Define the StoreItemList model
const StoreItemList = sequelize.define(tbl.TBL_ITEM_STORE, {
    id: {
        type: Sequelize.INTEGER(50),
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    department_code: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    department_name: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    UOM: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    item_name: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    opening_stock: {
        type: Sequelize.INTEGER(50),
        trim: true,
        allowNull: false
    },
    current_stock: {
        type: Sequelize.INTEGER(50),
        trim: true,
        allowNull: false
    },
    ADDED_BY: {
        type: Sequelize.INTEGER(50),
        allowNull: true
    }
});

module.exports = StoreItemList;

