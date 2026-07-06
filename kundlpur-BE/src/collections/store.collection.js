const { Op } = require("sequelize");
const db = require("../models");
const sequelize = require("../db/db-connection");

db.purchaseRequisition.hasMany(db.purchaseRequisitionList, {
    foreignKey: "purchaseRequisitionId",
    as: "purchaseRequisitionLists"
});

db.storeSupplier.hasMany(db.storeSupplierList, {
    foreignKey: "supplierId", // The key linking supplier to its lists
    as: "supplierLists" // Alias for the association
});

db.storeIssuePerson.hasMany(db.storeIssuePersonList, {
    foreignKey: "id", // The key linking supplier to its lists
    as: "issuePersonLists" // Alias for the association
});

db.storeItem.hasMany(db.storeItemList, {
    foreignKey: "id", // The key linking supplier to its lists
    as: "itemLists" // Alias for the association
});

db.storeDepartment.hasMany(db.storeDepartmentList, {
    foreignKey: "department_id",  // The key linking department to its items
    as: "departmentLists"         // Alias for the association (access through `departmentItems`)
});

db.purchaseRequisitionList.belongsTo(db.purchaseRequisition, {
    foreignKey: "purchaseRequisitionId",
});

db.purchaseOrder.hasMany(db.purchaseOrderList, {
    foreignKey: "purchaseOrderId",
    as: "purchaseOrderList"
});

db.purchaseOrderList.belongsTo(db.purchaseOrder, {
    foreignKey: "purchaseOrderId"
});

db.gateEntry.hasMany(db.gateEntryList, {
    foreignKey: "gateEntryId",
    as: "gateEntryList"
});

db.gateEntryList.belongsTo(db.gateEntry, {
    foreignKey: "gateEntryId"
});

db.inventory.hasMany(db.inventoryList, {
    foreignKey: "InventoryId",
    as: "inventoryLists"
});

db.inventoryList.belongsTo(db.inventory, {
    foreignKey: "InventoryId"
});

const TblStoreSupplier = db.storeSupplier;
const TblStoreSupplierList = db.storeSupplierList;
const TblStoreIssuePerson = db.storeIssuePerson;
const TblStoreIssuePersonList = db.storeIssuePerson;
const TblStoreItem = db.storeItem;
const TblStoreItemList = db.storeItemList;
const TblStoreDepartment = db.storeDepartment;
const TblStoreDepartmentList = db.storeDepartmentList;
const TblPurchaseRequisition = db.purchaseRequisition;
const TblPurchaseRequisitionList = db.purchaseRequisitionList;
const TblPurchaseOrder = db.purchaseOrder;
const TblPurchaseOrderList = db.purchaseOrderList;
const TblGateEntry = db.gateEntry;
const TblGateEntryList = db.gateEntryList;
const TblPaymentIn = db.paymentIn;
const TblSupplierName = db.supplierName;
const TblUom = db.uom;
const TblPaymentType = db.paymentType;
const TblInventory = db.inventory;
const TblInventoryList = db.inventoryList;
const TblStock = db.stock;
const TblItemHead = db.itemHead;
const tblEmployee = db.employees;
const TblAdmin = db.admin;

class StoreCollection {
    addSupplierMaster = async (req) => {
        try {
            const { supplierName, address, mobileNo, gstNo } = req.body;
            const ADDED_BY = req.user.id;

            // Create Supplier Entry
            const supplier = await TblStoreSupplier.create({
                supplierName,
                address,
                mobileNo,
                gstNo,
                ADDED_BY
            });

            return {
                data: supplier,
                supplierId: supplier.id // Return the created supplier's ID
            };
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getSupplierMaster = async (req) => {
        try {
            const data = await TblStoreSupplier.findAll({
                include: [
                    {
                        model: TblStoreSupplierList,
                        as: "supplierLists"
                    }
                ],
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editSupplierMaster = async (req) => {
        try {
            const { id, supplierName, address, mobileNo, gstNo } = req.body;
    
            console.log(id, supplierName, address, mobileNo, gstNo);
    
            // Find the existing supplier by ID
            const supplier = await TblStoreSupplier.findByPk(id);
    
            if (!supplier) {
                return { status: false, message: "Supplier not found" };
            }
    
            // Update the supplier fields
            await supplier.update({
                supplierName,
                address,
                mobileNo,
                gstNo,
            });
    
            return {
                status: true,
                message: "Supplier updated successfully",
                data: supplier,
            };
        } catch (error) {
            console.error("Error updating supplier:", error);
            return {
                status: false,
                message: "Failed to update supplier",
                error,
            };
        }
    };
    
    deleteSupplierMaster = async (req) => {
        try {
            const { id } = req.query;
    
            if (!id) {
                return { status: false, message: "Supplier ID is required for deletion." };
            }
    
            const supplier = await TblStoreSupplier.findOne({ where: { id } });
    
            if (!supplier) {
                return { status: false, message: "Supplier not found." };
            }
    
            await TblStoreSupplier.destroy({ where: { id } });
    
            return { status: true, message: "Supplier deleted successfully." };
        } catch (error) {
            console.error("Error deleting supplier:", error);
            return {
                status: false,
                message: "An error occurred while deleting the supplier.",
                error: error.message,
            };
        }
    };
    

    addIssuePersonMaster = async (req) => {
        try {
            const { issuePersonName } = req.body;
            const ADDED_BY = req.user.id;

            // Create Supplier Entry
            const issuePerson = await TblStoreIssuePerson.create({
                issuePersonName,
                ADDED_BY
            });

            return {
                data: issuePerson,
                IssuePersonId: issuePerson.id // Return the created supplier's ID
            };
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getIssuePersonMaster = async (req) => {
        try {
            const data = await TblStoreIssuePerson.findAll({
                include: [
                    {
                        model: TblStoreIssuePersonList,
                        as: "issuePersonLists"
                    }
                ],
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    addItemMaster = async (req) => {
        try {
            const { departmentCode, departmentName, itemName, UOM, openingStock } = req.body;
            console.log(departmentCode, departmentName, itemName, openingStock);
            const ADDED_BY = req.user.id;

            // Create Supplier Entry
            const item = await TblStoreItem.create({
                department_code: departmentCode,   // Ensure the field names match the model
                department_name: departmentName,   // Ensure the field names match the model
                item_name: itemName,
                UOM: UOM,            // Ensure the field names match the model
                opening_stock: openingStock,
                current_stock: openingStock,    // Ensure the field names match the model
                ADDED_BY
            });
            return {
                data: item,
                itemId: item.id // Return the created supplier's ID
            };
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editItemMaster = async (req) => {
        try {
            const { id, department_code, department_name, UOM, item_name, opening_stock, current_stock } = req.body;

            // Log incoming data for debugging
            console.log(id, department_code, department_name, item_name, opening_stock, current_stock);

            // Find the existing item by ID
            const item = await TblStoreItem.findByPk(id);

            if (!item) {
                // Handle case where item does not exist
                return { status: false, message: "Item not found" };
            }

            // Update the item fields
            await item.update({
                department_code,
                department_name,
                UOM,
                item_name,
                opening_stock,
                current_stock,
            });

            // Return the updated item
            return {
                status: true,
                message: "Item updated successfully",
                data: item,
            };
        } catch (error) {
            console.error("Error updating item:", error);
            return {
                status: false,
                message: "Failed to update item",
                error,
            };
        }
    };

    deleteItemMaster = async (req) => {
        try {
            const { id } = req.query; // Extract id from the payload
            if (!id) {
                return {
                    status: false,
                    message: "Item ID is required for deletion.",
                };
            }

            // Check if the item exists
            const item = await TblStoreItem.findOne({ where: { id } });
            if (!item) {
                return {
                    status: false,
                    message: "Item not found.",
                };
            }

            // Delete the item
            await TblStoreItem.destroy({ where: { id } });

            return {
                status: true,
                message: "Item deleted successfully.",
            };
        } catch (error) {
            console.error("Error deleting item:", error);
            return {
                status: false,
                message: "An error occurred while deleting the item.",
                error: error.message,
            };
        }
    };

    getItemMaster = async (req) => {
        try {
            const data = await TblStoreItem.findAll({
                include: [
                    {
                        model: TblStoreItemList,
                        as: "itemLists"
                    }
                ],
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    addDepartmentMaster = async (req) => {
        try {
            const { departmentName, departmentAddress } = req.body;
            console.log(departmentName, departmentAddress, req.body);

            const ADDED_BY = req.user.id;

            // Generate Department Code based on departmentName and ID (ID will be auto-incremented after creation)
            let departmentCode = '';

            // Generate department code before creating the department
            departmentCode = departmentName.slice(0, 3).toUpperCase() + '000'; // Temporary code (will update later)

            // Create the department entry with the temporary departmentCode
            const department = await TblStoreDepartment.create({
                departmentName,
                departmentAddress,
                addedBy: ADDED_BY,
                departmentCode // Set the departmentCode before saving
            });

            // Now update the departmentCode to reflect the correct ID
            departmentCode = departmentName.slice(0, 3).toUpperCase() + department.id;

            console.log("dept code ", departmentCode);

            // Update the department with the generated departmentCode
            department.departmentCode = departmentCode;
            await department.save();

            return {
                data: department,
                departmentId: department.id // Return the created department's ID
            };
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getDepartmentMaster = async (req) => {
        try {
            const data = await TblStoreDepartment.findAll({
                include: [
                    {
                        model: TblStoreDepartmentList,
                        as: "departmentLists"
                    }
                ],
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editDepartmentMaster = async (req) => {
        try {
            const { id, departmentName, departmentAddress } = req.body;

            console.log(id, departmentName, departmentAddress);

            // Find the existing department by ID
            const department = await TblStoreDepartment.findByPk(id);

            if (!department) {
                return { status: false, message: "Department not found" };
            }

            // Update the department fields
            await department.update({
                departmentName,
                departmentAddress,
            });

            return {
                status: true,
                message: "Department updated successfully",
                data: department,
            };
        } catch (error) {
            console.error("Error updating department:", error);
            return {
                status: false,
                message: "Failed to update department",
                error,
            };
        }
    };

    deleteDepartmentMaster = async (req) => {
        try {
            const { id } = req.query;

            if (!id) {
                return { status: false, message: "Department ID is required for deletion." };
            }

            const department = await TblStoreDepartment.findOne({ where: { id } });

            if (!department) {
                return { status: false, message: "Department not found." };
            }

            await TblStoreDepartment.destroy({ where: { id } });

            return { status: true, message: "Department deleted successfully." };
        } catch (error) {
            console.error("Error deleting department:", error);
            return {
                status: false,
                message: "An error occurred while deleting the department.",
                error: error.message,
            };
        }
    };


    addPurchaseRequisition = async (req) => {
        try {
            const { supplierCode, supplierName, departmentCode, departmentName, address, city, state, pincode, purchaseRequisitionDate, deliveryDate, mobileNo, remark, approver1, approver2, approver3, approver4, purchaseRequisitionList } = req.body;
            const ADDED_BY = req.user.id;
            const today = new Date();
            const day = String(today.getDate()).padStart(2, '0');
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const year = String(today.getFullYear()).slice(-2);

            // Assuming `XX` is a sequential number for the day
            const lastRequisition = await TblPurchaseRequisition.findOne({
                order: [['createdAt', 'DESC']]
            });

            const lastNumber = lastRequisition ? parseInt(lastRequisition.purchaseRequisitionNo.slice(-2)) : 0;
            const nextNumber = String(lastNumber + 1).padStart(2, '0');

            const purchaseRequisitionNo = `PRQ-${day}${month}${year}-${nextNumber}`;

            console.log("getting all test data ", day, month, year, nextNumber);

            const data = await TblPurchaseRequisition.create({
                purchaseRequisitionNo,
                supplierCode,
                supplierName,
                departmentCode,
                departmentName,
                address,
                city,
                state,
                pincode,
                purchaseRequisitionDate,
                deliveryDate,
                mobileNo,
                remark,
                approver1,
                approver2,
                approver3,
                approver4,
                ADDED_BY,
                purchaseRequisitionList
            }).then(async (res) => {
                let purchaseRequisitionLists = [];
                purchaseRequisitionList.forEach((e) => {
                    purchaseRequisitionLists.push({
                        purchaseRequisitionId: res.id,
                        itemNo: e.itemNo,
                        itemName: e.itemName,
                        HSN: e.HSN,
                        UOM: e.UOM,
                        quantity: e.quantity,
                        price: e.price,
                        discount: e.discount,
                        GST: e.GST,
                        total: e.total
                    });
                });
                await TblPurchaseRequisitionList.bulkCreate(purchaseRequisitionLists).then(async (resp) => {
                    res.dataValues["purchaseRequisitionList"] = resp;
                });
                return {
                    data: res.dataValues
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getPurchaseRequisition = async (req) => {
        try {
            const data = await TblPurchaseRequisition.findAll({
                include: [
                    {
                        model: TblPurchaseRequisitionList,
                        as: "purchaseRequisitionLists"
                    }
                ],
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getPurchaseRequisitionNo = async (req) => {
        try {
            const data = await TblPurchaseRequisition.findAll({
                attributes: ['purchaseRequisitionNo'], // Select only the purchaseRequisitionNo field
                order: [["id", "DESC"]],
                include: [
                    {
                        model: TblPurchaseRequisitionList,
                        as: "purchaseRequisitionLists",
                        attributes: [] // Exclude all attributes from the included model
                    }
                ]
            });
            return data;
        } catch (error) {
            console.log("Error fetching purchase requisition numbers:", error);
            return error;
        }
    };


    editPurchaseRequisition = async (req) => {
        try {
            const { id, purchaseRequisitionNo, supplierCode, supplierName, departmentCode, departmentName, address, city, state, pincode, purchaseRequisitionDate, deliveryDate, mobileNo, remark, approver1, approver2, approver3, approver4, isApprover1, isApprover2, isApprover3, isApprover4, purchaseRequisitionList } = req.body;

            const data = await TblPurchaseRequisition.update(
                {
                    purchaseRequisitionNo: purchaseRequisitionNo,
                    supplierCode: supplierCode,
                    supplierName: supplierName,
                    departmentCode: departmentCode,
                    departmentName: departmentName,
                    address: address,
                    city: city,
                    state: state,
                    pincode: pincode,
                    purchaseRequisitionDate: purchaseRequisitionDate,
                    deliveryDate: deliveryDate,
                    mobileNo: mobileNo,
                    remark: remark,
                    approver1: approver1,
                    approver2: approver2,
                    approver3: approver3,
                    approver4: approver4,
                    isApprover1: isApprover1,
                    isApprover2: isApprover2,
                    isApprover3: isApprover3,
                    isApprover4: isApprover4
                },
                {
                    where: {
                        id: id
                    }
                }
            );

            const updatedPurchaseRequisitionLists = await Promise.all(purchaseRequisitionList.map(async (e) => {
                const updatedPurchaseRequisitionList = await TblPurchaseRequisitionList.update(
                    {
                        itemNo: e.itemNo,
                        itemName: e.itemName,
                        HSN: e.HSN,
                        UOM: e.UOM,
                        quantity: e.quantity,
                        price: e.price,
                        discount: e.discount,
                        GST: e.GST,
                        total: e.total
                    },
                    {
                        where: {
                            id: e.id,
                            purchaseRequisitionId: id
                        }
                    }
                );
                return updatedPurchaseRequisitionList;
            }));

            const responseData = {
                purchaseRequisition: data,
                purchaseRequisitionList: updatedPurchaseRequisitionLists
            }
            return responseData;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    deletePurchaseRequisition = async (req) => {
        try {
            const { id } = req.query;
            const data = TblPurchaseRequisition.destroy({
                where: {
                    id: id
                }
            }).then(async (res) => {
                await TblPurchaseRequisitionList.destroy({
                    where: {
                        purchaseRequisitionId: id
                    }
                });
                return {
                    msg: "Deleted Successfully"
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    addPurchaseOrder = async (req) => {
        try {
            const {
                purchaseRequisitonNo, supplierCode, supplierName, departmentCode, departmentName, address, city, state, pincode,
                purchaseOrderDate, deliveryDate, mobileNo, contactPerson, contactName, remark, purchaseOrderList
            } = req.body;

            const ADDED_BY = req.user.id;
            const today = new Date();
            const day = String(today.getDate()).padStart(2, '0');
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const year = String(today.getFullYear()).slice(-2);

            // Get the last purchase order and generate the next number
            const lastPROrder = await TblPurchaseOrder.findOne({
                order: [['createdAt', 'DESC']]
            });

            const lastNumber = lastPROrder && lastPROrder.purchaseOrderNo
                ? parseInt(lastPROrder.purchaseOrderNo.split('-').pop(), 10) || 0
                : 0;

            const nextNumber = String(lastNumber + 1).padStart(2, '0');
            const purchaseOrderNo = `PRO-${day}${month}${year}-${nextNumber}`;

            console.log("getting pro ", day, month, year, lastNumber, nextNumber);

            const data = await TblPurchaseOrder.create({
                purchaseRequisitonNo,
                purchaseOrderNo,
                supplierCode,
                supplierName,
                departmentCode,
                departmentName,
                address,
                city,
                state,
                pincode,
                purchaseOrderDate,
                deliveryDate,
                mobileNo,
                contactPerson,
                contactName,
                remark,
                ADDED_BY,
                purchaseOrderList
            }).then(async (res) => {
                const purchaseOrderLists = purchaseOrderList.map((e) => ({
                    purchaseOrderId: res.id,
                    itemNo: e.itemNo,
                    itemName: e.itemName,
                    HSN: e.HSN,
                    UOM: e.UOM,
                    quantity: e.quantity,
                    price: e.price,
                    discount: e.discount,
                    GST: e.GST,
                    total: e.total
                }));

                await TblPurchaseOrderList.bulkCreate(purchaseOrderLists).then(async (resp) => {
                    res.dataValues["purchaseOrderList"] = resp;
                });

                return {
                    data: res.dataValues
                };
            });

            return data;
        } catch (error) {
            console.error("Error in addPurchaseOrder:", error);
            throw new Error("Failed to add purchase order");
        }
    };


    getPurchaseOrder = async (req) => {
        try {
            const data = await TblPurchaseOrder.findAll({
                include: [
                    {
                        model: TblPurchaseOrderList,
                        as: "purchaseOrderList"
                    }
                ],
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    editPurchaseOrder = async (req) => {
        try {
            const { id, purchaseRequisitonNo, purchaseOrderNo, supplierCode, supplierName, departmentCode, departmentName, address, city, state, pincode, purchaseOrderDate, deliveryDate, mobileNo, contactPerson, contactName, remark, purchaseOrderList } = req.body;

            const data = await TblPurchaseOrder.update(
                {
                    purchaseRequisitonNo: purchaseRequisitonNo,
                    purchaseOrderNo: purchaseOrderNo,
                    supplierCode: supplierCode,
                    supplierName: supplierName,
                    departmentCode: departmentCode,
                    departmentName: departmentName,
                    address: address,
                    city: city,
                    state: state,
                    pincode: pincode,
                    purchaseOrderDate: purchaseOrderDate,
                    deliveryDate: deliveryDate,
                    mobileNo: mobileNo,
                    contactPerson: contactPerson,
                    contactName: contactName,
                    remark: remark
                },
                {
                    where: {
                        id: id
                    }
                }
            );

            const updatedPurchaseOrderLists = await Promise.all(purchaseOrderList.map(async (e) => {
                const updatedPurchaseOrderList = await TblPurchaseOrderList.update(
                    {
                        itemNo: e.itemNo,
                        itemName: e.itemName,
                        HSN: e.HSN,
                        UOM: e.UOM,
                        quantity: e.quantity,
                        price: e.price,
                        discount: e.discount,
                        GST: e.GST,
                        total: e.total
                    },
                    {
                        where: {
                            id: e.id,
                            purchaseOrderId: id
                        }
                    }
                );
                return updatedPurchaseOrderList;
            }));

            const responseData = {
                purchaseOrder: data,
                purchaseOrderList: updatedPurchaseOrderLists
            }
            return responseData;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    deletePurchaseOrder = async (req) => {
        try {
            const { id } = req.query;
            const data = await TblPurchaseOrder.destroy({
                where: {
                    id: id
                }
            }).then(async (res) => {
                await TblPurchaseOrderList.destroy({
                    where: {
                        purchaseOrderId: id
                    }
                });
                return {
                    msg: "Deleted Successfully"
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    addGateEntry = async (req) => {
        try {
            const { date, time, gateEntryNo, challanNo, billNo, purchaseOrderNo, supplierCode, supplierName, gateEntryList } = req.body;
            const ADDED_BY = req.user.id;

            const data = await TblGateEntry.create({
                date,
                time,
                gateEntryNo,
                challanNo,
                billNo,
                purchaseOrderNo,
                supplierCode,
                supplierName,
                ADDED_BY,
                gateEntryList
            }).then(async (res) => {
                let gateEntryLists = [];
                gateEntryList.forEach((e) => {
                    gateEntryLists.push({
                        gateEntryId: res.id,
                        itemNo: e.itemNo,
                        itemName: e.itemName,
                        departmentCode: e.departmentCode,
                        departmentName: e.departmentName,
                        UOM: e.UOM,
                        orderQuantity: e.orderQuantity,
                        acceptedQuantity: e.acceptedQuantity,
                        returnQuantity: e.returnQuantity,
                        remark: e.remark
                    });
                });
                await TblGateEntryList.bulkCreate(gateEntryLists).then(async (resp) => {
                    res.dataValues["gateEntryList"] = resp
                });
                return {
                    data: res.dataValues
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    getGateEntry = async (req) => {
        try {
            const data = await TblGateEntry.findAll({
                include: [
                    {
                        model: TblGateEntryList,
                        as: "gateEntryList"
                    }
                ],
                order: [["id", "DESC"]]
            });
            for (const prices of data) {
                for (let i = 0; i < prices.gateEntryList.length; i++) {
                    const price = await TblPurchaseOrderList.findOne({
                        where: {
                            itemNo: prices.gateEntryList[i].itemNo
                        },
                    });
                    if (price) {
                        prices.gateEntryList[i].setDataValue('price', price.price)
                        prices.gateEntryList[i].setDataValue('total', price.total)
                    }
                }
            }
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    editGateEntry = async (req) => {
        try {
            const { id, date, time, gateEntryNo, purchaseOrderNo, supplierCode, supplierName, gateEntryList } = req.body;

            const data = await TblGateEntry.update(
                {
                    date: date,
                    time: time,
                    gateEntryNo: gateEntryNo,
                    purchaseOrderNo: purchaseOrderNo,
                    supplierCode: supplierCode,
                    supplierName: supplierName
                },
                {
                    where: {
                        id: id
                    }
                }
            );

            const updatedGateEntryLists = await Promise.all(gateEntryList.map(async (e) => {
                const updatedGateEntryList = await TblGateEntryList.update(
                    {
                        itemNo: e.itemNo,
                        itemName: e.itemName,
                        departmentCode: e.departmentCode,
                        departmentName: e.departmentName,
                        UOM: e.UOM,
                        orderQuantity: e.orderQuantity,
                        acceptedQuantity: e.acceptedQuantity,
                        returnQuantity: e.returnQuantity,
                        remark: e.remark
                    },
                    {
                        where: {
                            id: e.id,
                            gateEntryId: id
                        }
                    }
                );
                return updatedGateEntryList;
            }));

            const responseData = {
                gateEntry: data,
                gateEntryList: updatedGateEntryLists
            }
            return responseData;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    deleteGateEntry = async (req) => {
        try {
            const { id } = req.query;

            const data = await TblGateEntry.destroy({
                where: {
                    id: id
                }
            }).then(async (res) => {
                await TblGateEntryList.destroy({
                    where: {
                        gateEntryId: id
                    }
                });
                return {
                    msg: "Deleted Successfully"
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    addPaymentIn = async (req) => {
        try {
            const { purchaseOrderNo, supplierName, supplierCode,
                departmentCode, departmentName, paymentType, paymentMode, paymentAmount, paymentDate } = req.body;
            const ADDED_BY = req.user.id;

            const data = await TblPaymentIn.create({
                purchaseOrderNo,
                supplierName,
                supplierCode,
                departmentCode,
                departmentName,
                paymentType,
                paymentMode,
                paymentAmount,
                paymentDate,
                ADDED_BY
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    getPaymentIn = async (req) => {
        try {
            const data = await TblPaymentIn.findAll({
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    editPaymentIn = async (req) => {
        try {
            const { id, purchaseOrderNo, supplierName, supplierCode,
                departmentCode, departmentName, paymentType, paymentMode, paymentAmount, paymentDate } = req.body;

            const data = await TblPaymentIn.update(
                {
                    purchaseOrderNo: purchaseOrderNo,
                    supplierName: supplierName,
                    supplierCode: supplierCode,
                    departmentCode: departmentCode,
                    departmentName: departmentName,
                    paymentType: paymentType,
                    paymentMode: paymentMode,
                    paymentAmount: paymentAmount,
                    paymentDate: paymentDate
                },
                {
                    where: {
                        id: id
                    }
                }
            );
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    deletePaymentIn = async (req) => {
        try {
            const { id } = req.query;
            const data = await TblPaymentIn.destroy({
                where: {
                    id: id
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error
        }
    };

    addSupplierName = async (req) => {
        try {
            const { supplierCode, supplierName_en, supplierName_hi } = req.body;
            const data = await TblSupplierName.create({
                supplierCode,
                supplierName_en,
                supplierName_hi
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getSupplierName = async (req) => {
        try {
            const data = await TblSupplierName.findAll();
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editSupplierName = async (req) => {
        try {
            const { id, supplierCode, supplierName_en, supplierName_hi, status } = req.body;
            const data = await TblSupplierName.update(
                {
                    supplierCode: supplierCode,
                    supplierName_en: supplierName_en,
                    supplierName_hi: supplierName_hi,
                    status: status
                },
                {
                    where: {
                        id: id
                    }
                }
            );
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    deleteSupplierName = async (req) => {
        try {
            const { id } = req.query;
            const data = await TblSupplierName.destroy({
                where: {
                    id: id
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    addUom = async (req) => {
        try {
            const { UOMCode, UOM } = req.body;
            const data = await TblUom.create({
                UOMCode,
                UOM
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getUom = async (req) => {
        try {
            const data = await TblUom.findAll();
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editUom = async (req) => {
        try {
            const { id, UOMCode, UOM, status } = req.body;
            const data = await TblUom.update(
                {
                    UOMCode: UOMCode,
                    UOM: UOM,
                    status: status
                },
                {
                    where: {
                        id: id
                    }
                }
            );
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    deleteUom = async (req) => {
        try {
            const { id } = req.query;
            const data = await TblUom.destroy({
                where: {
                    id: id
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    addPaymentType = async (req) => {
        try {
            const { paymentTypeCode, paymentTypeName } = req.body;
            const data = await TblPaymentType.create({
                paymentTypeCode,
                paymentTypeName
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getPaymentType = async (req) => {
        try {
            const data = await TblPaymentType.findAll();
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editPaymentType = async (req) => {
        try {
            const { id, paymentTypeCode, paymentTypeName, status } = req.body;
            const data = await TblPaymentType.update(
                {
                    paymentTypeCode: paymentTypeCode,
                    paymentTypeName: paymentTypeName,
                    status: status
                },
                {
                    where: {
                        id: id
                    }
                }
            );
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    deletePaymentType = async (req) => {
        try {
            const { id } = req.query;
            const data = await TblPaymentType.destroy({
                where: {
                    id: id
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    addInventory = async (req) => {
        try {
            const {
                Date, Time, FromDepartmentCode, FromDepartmentName,
                ToDepartmentCode, ToDepartmentName, SupplierCode, billNo, challanNo, gateEntryNo,
                SupplierName, StaffName, Remark, inventory_list, GateEntryId
            } = req.body;

            const ADDED_BY = req.user.id;

            // Generate IssueChallanNo if StaffName is provided
            let issueChallanNo = null;
            console.log("staff ", StaffName);
            if (StaffName) {
                // Retrieve the current count of inventory entries for "Purchase Issue" to generate a unique number
                console.log("try 01 ", StaffName);

                const issueCount = await TblInventory.count({
                    where: {
                        StaffName: { [Op.ne]: null }, // Count entries where StaffName is not null
                    }
                });

                console.log("issue count ", issueCount);

                // Generate the IssueChallanNo based on count + 1
                issueChallanNo = `PIC${String(issueCount + 1).padStart(2, '0')}`; // Format as PIC01, PIC02, etc.
                console.log("challan no.", issueChallanNo);

            }

            // Create inventory entry
            const data = await TblInventory.create({
                Date,
                Time,
                FromDepartmentCode,
                FromDepartmentName,
                ToDepartmentCode,
                ToDepartmentName,
                SupplierCode,
                SupplierName,
                billNo,
                challanNo,
                gateEntryNo,
                StaffName,
                Remark,
                ADDED_BY,
                inventory_list,
                IssueChallanNo: issueChallanNo // Include the dynamically generated field
            }).then(async (res) => {
                let inventoryLists = [];

                // Prepare inventory list entries and update current stock
                for (const e of inventory_list) {
                    // Find the item by MaterialCode
                    const item = await TblStoreItem.findOne({
                        where: { id: e.MaterialCode } // Ensure MaterialCode corresponds to the `id` in TblStoreItem
                    });

                    if (item) {
                        const currentStock = item.current_stock; // Extract current stock
                        const quantity = parseFloat(e.Quantity, 10); // Convert Quantity to integer
                        let issueQuantity;
                        if (e.IssueQuantity !== undefined && e.IssueQuantity !== null) {
                            issueQuantity = parseFloat(e.IssueQuantity, 10); // Convert IssueQuantity to integer
                        } else {
                            issueQuantity = null;
                        }
                        let returnQuantity;
                        if (e.ReturnQuantity !== undefined && e.ReturnQuantity !== null) {
                            returnQuantity = parseInt(e.ReturnQuantity, 10); // Convert returnQuantity to integer
                        } else {
                            returnQuantity = null;
                        }
                        if (isNaN(quantity)) {
                            console.log(`Invalid quantity for MaterialCode ${e.MaterialCode}: ${e.Quantity}`);
                            continue;
                        }

                        // Update current stock
                        let adjustStock;
                        if (issueQuantity !== undefined && issueQuantity !== null) {
                            adjustStock = currentStock - issueQuantity;
                        } else if (returnQuantity !== undefined && returnQuantity !== null) {
                            adjustStock = currentStock + returnQuantity;
                        } else {
                            adjustStock = currentStock + quantity;
                        }

                        console.log("updated stock ", adjustStock, issueQuantity, currentStock);

                        await item.update({
                            current_stock: adjustStock // Set new current_stock
                        });

                        console.log(`Updated stock for MaterialCode ${e.MaterialCode}:`, adjustStock);

                        // Prepare inventory list entry
                        inventoryLists.push({
                            InventoryId: res.id,
                            MaterialCode: e.MaterialCode,
                            MaterialName: e.MaterialName,
                            UOM: e.UOM,
                            OpeningStock: currentStock, // Set opening stock from item data
                            AdjustStock: adjustStock,  // Set adjusted stock
                            Quantity: quantity,
                            IssueQuantity: issueQuantity, // Issue quantity to add
                            ReturnQuantity: returnQuantity,
                            Amount: e.Amount,
                            Price: e.price,
                            Discount: e.discount,
                            GST: e.GST,
                            Total: e.total
                        });
                    } else {
                        console.log("getting data ", e);
                        console.log(`MaterialCode ${e.MaterialCode} not found`);
                    }
                }

                // Bulk create inventory list
                await TblInventoryList.bulkCreate(inventoryLists).then(async (resp) => {
                    res.dataValues["inventoryList"] = resp;
                });

                if (GateEntryId) {
                    const gateEntry = await TblGateEntry.findOne({ where: { id: GateEntryId } });
                    if (gateEntry) {
                        await gateEntry.update({ completed: true });
                        console.log(`Gate entry ${GateEntryId} marked as completed.`);
                    } else {
                        console.log(`Gate entry ${GateEntryId} not found.`);
                    }
                }
                
                return {
                    data: res.dataValues
                };
            });

            return data;

        } catch (error) {
            console.error(error);
            return error;
        }
    };


    getInventory = async (page = 1, limit = 25, filters = {}) => {
        try {
            const offset = (page - 1) * limit;
            
            // Build the where clause for main table
            const whereClause = {};
            
            // Date filter
            if (filters.fromDate || filters.toDate) {
                whereClause.Date = {};
                if (filters.fromDate) {
                    whereClause.Date[Op.gte] = new Date(filters.fromDate);
                }
                if (filters.toDate) {
                    whereClause.Date[Op.lte] = new Date(filters.toDate);
                }
            }
            
            // Entry type filter (Purchase Entry vs Purchase Issue)
            if (filters.entryType === "Purchase Entry") {
                whereClause.StaffName = { [Op.is]: null };
            } else if (filters.entryType === "Purchase Issue") {
                whereClause.StaffName = { [Op.not]: null };
            }
            
            // Department code filter - MariaDB compatible
            if (filters.deptCode) {
                whereClause[Op.or] = [
                    { 
                        FromDepartmentCode: { 
                            [Op.like]: `%${filters.deptCode}%`
                        }
                    },
                    {
                        ToDepartmentCode: {
                            [Op.like]: `%${filters.deptCode}%`
                        }
                    }
                ];
            }

            if (filters.IssuePerson) {
                whereClause.StaffName = { 
                    [Op.like]: `%${filters.IssuePerson}%`
                };
            }
            
            // Supplier name filter - MariaDB compatible with case-insensitive option
            if (filters.supName) {
                // Option 1: Simple LIKE (case-sensitive)
                whereClause.SupplierName = { 
                    [Op.like]: `%${filters.supName}%`
                };
                
                /*
                // Option 2: Case-insensitive using LOWER() - uncomment if needed
                whereClause[Op.and] = [
                    Sequelize.where(
                        Sequelize.fn('LOWER', Sequelize.col('SupplierName')),
                        {
                            [Op.like]: `%${filters.supName.toLowerCase()}%`
                        }
                    )
                ];
                */
            }
            
            // Build include clause for inventory lists
            const includeClause = {
                model: TblInventoryList,
                as: "inventoryLists"
            };
            
            // Material names filter
            if (filters.materialNames && filters.materialNames.length > 0) {
                includeClause.where = {
                    MaterialName: {
                        [Op.in]: filters.materialNames
                    }
                };
            }
            
            // Get total count with the same filters
            const total = await TblInventory.count({
                include: [includeClause],
                where: whereClause,
                distinct: true
            });
            
            // Get paginated data
            const data = await TblInventory.findAll({
                include: [includeClause],
                where: whereClause,
                order: [["id", "DESC"]],
                limit: limit,
                offset: offset,
                raw: true,
                nest: true
            });
            
            // Process usernames
            for (const username of data) {
                const employeeName = await tblEmployee.findOne({
                    where: {
                        id: username.ADDED_BY
                    }
                });
    
                const adminName = await TblAdmin.findOne({
                    where: {
                        id: username.ADDED_BY
                    }
                });
    
                if (employeeName) {
                    username.ADDED_BY = employeeName.Username;
                }
    
                if (adminName) {
                    username.ADDED_BY = adminName.username;
                }
            }
            
            return {
                items: data,
                total: total,
                page: page,
                limit: limit
            };
        } catch (error) {
            console.error("Error in getInventory:", error);
            throw error;
        }
    };

    editInventory = async (req) => {
        try {
            const { id, Date, Time, FromDepartmentCode, FromDepartmentName, ToDepartmentCode, ToDepartmentName, SupplierCode, SupplierName, Remark, inventory_list } = req.body;
            const data = await TblInventory.update(
                {
                    Date: Date,
                    Time: Time,
                    FromDepartmentCode: FromDepartmentCode,
                    FromDepartmentName: FromDepartmentName,
                    ToDepartmentCode: ToDepartmentCode,
                    ToDepartmentName: ToDepartmentName,
                    SupplierCode: SupplierCode,
                    SupplierName: SupplierName,
                    Remark: Remark
                },
                {
                    where: {
                        id: id
                    }
                }
            );
            const updatedInventoryLists = await Promise.all(inventory_list.map(async (e) => {
                const updatedList = await TblInventoryList.update(
                    {
                        MaterialCode: e.MaterialCode,
                        MaterialName: e.MaterialName,
                        UOM: e.UOM,
                        OpeningStock: e.OpeningStock,
                        AdjustStock: e.AdjustStock,
                        Quantity: e.Quantity,
                        IssueQuantity: e.IssueQuantity,
                        ReturnQuantity: e.ReturnQuantity,
                        Amount: e.Amount
                    },
                    {
                        where: {
                            InventoryId: id,
                            id: e.id
                        }
                    }
                );
                return updatedList;
            }));
            const responseData = {
                Inventory: data,
                InventoryLists: updatedInventoryLists
            }
            return responseData;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    deleteInventory = async (req) => {
        try {
            const { id } = req.query;

            // Fetch the inventory and its associated inventory list
            const inventory = await TblInventory.findOne({
                where: { id: id },
                include: [
                    {
                        model: TblInventoryList,
                        as: "inventoryLists", // Assuming this is the alias in the relation
                    }
                ],
            });

            if (!inventory) {
                return { msg: "Inventory not found" };
            }

            // Deduct Quantity from current_stock in TblStoreItem
            for (const list of inventory.inventoryLists) {
                // Find the item in TblStoreItem
                const item = await TblStoreItem.findOne({
                    where: { item_name: list.MaterialName },
                });

                if (item) {
                    const newStock = parseFloat(item.current_stock) - parseFloat(list.Quantity);

                    // if (newStock < 0) {
                    //     return { msg: `Insufficient stock for item: ${item.item_name}` };
                    // }

                    // Update the current_stock in TblStoreItem
                    await TblStoreItem.update(
                        { current_stock: newStock },
                        { where: { id: item.id } }
                    );
                } else {
                    return { msg: `Item not found in master: ${list.MaterialName}` };
                }
            }

            // Delete the inventory list and the inventory
            await TblInventoryList.destroy({
                where: { InventoryId: id },
            });

            await TblInventory.destroy({
                where: { id: id },
            });

            return { msg: "Inventory deleted successfully and stock adjusted" };

        } catch (error) {
            console.log(error);
            return { error: error.message };
        }
    };


    addStock = async (req) => {
        try {
            const { Date, Time, DepartmentCode, DepartmentName, ItemCode, ItemName, UOM, Quantity, Remark } = req.body;
            const data = await TblStock.create({
                Date,
                Time,
                DepartmentCode,
                DepartmentName,
                ItemCode,
                ItemName,
                UOM,
                Quantity,
                Remark
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getStock = async (req) => {
        try {
            const data = await TblStock.findAll();
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editStock = async (req) => {
        try {
            const { id, Date, Time, DepartmentCode, DepartmentName, ItemCode, ItemName, UOM, Quantity, Remark } = req.body;
            const data = await TblStock.update(
                {
                    Date: Date,
                    Time: Time,
                    DepartmentCode: DepartmentCode,
                    DepartmentName: DepartmentName,
                    ItemCode: ItemCode,
                    ItemName: ItemName,
                    UOM: UOM,
                    Quantity: Quantity,
                    Remark: Remark
                },
                {
                    where: {
                        id: id
                    }
                }
            );
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    deleteStock = async (req) => {
        try {
            const { id } = req.query;
            const data = await TblStock.destroy({
                where: {
                    id: id
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    addItem = async (req) => {
        try {
            const { itemCode, itemNameHindi, itemNameEnglish } = req.body;
            const data = await TblItemHead.create({
                itemCode,
                itemNameHindi,
                itemNameEnglish
            });
            return data;
        } catch (error) {

        }
    };

    getItem = async (req) => {
        try {
            const data = await TblItemHead.findAll();
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    editItem = async (req) => {
        try {
            const { id, itemCode, itemNameHindi, itemNameEnglish } = req.body;
            const data = await TblItemHead.update(
                {
                    itemCode: itemCode,
                    itemNameHindi: itemNameHindi,
                    itemNameEnglish: itemNameEnglish
                },
                {
                    where: {
                        id: id
                    }
                }
            );
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    deleteItem = async (req) => {
        try {
            const { id } = req.query;
            const data = await TblItemHead.destroy({
                where: {
                    id: id
                }
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };

    getApprover = async (req) => {
        try {
            const userId = req.user.id;
            const data = await TblPurchaseRequisition.findAll({
                where: {
                    [Op.or]: [
                        { approver1: userId },
                        { approver2: userId },
                        { approver3: userId },
                        { approver4: userId },
                    ]
                },
                include: [
                    {
                        model: TblPurchaseRequisitionList,
                        as: "purchaseRequisitionLists"
                    }
                ],
                order: [["id", "DESC"]]
            });
            return data;
        } catch (error) {
            console.log(error);
            return error;
        }
    };
}

module.exports = new StoreCollection();