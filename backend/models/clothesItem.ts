import mongoose = require("mongoose");

//Create a new schema instance
const clothesItemSchema = new mongoose.Schema({
    //Create a custom schema for clothes
    id: {
        type: Number,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    fit: {
        type: String,
        required: true,
        enum: ["men", "women", "kids"]
    },
    category: {
        type: String,
        required: true,
        enum: ["t-shirt", "shirt", "hoodie", "pants", "shorts"]
    },
    color: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    size: {
        type: String,
        required: true,
        enum: ["XS", "S", "M", "L", "XL", "XXL"]
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    itemQuantity: {
        type: Number,
        required: true
    }
});

const ClothesItem = mongoose.model("ClothesItem", clothesItemSchema);

export = ClothesItem;