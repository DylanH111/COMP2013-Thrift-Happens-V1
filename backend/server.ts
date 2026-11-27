//Imports
import express = require("express");
import mongoose = require("mongoose");
import cors = require("cors");
import dotenv = require("dotenv");
import ClothesItem = require("./models/clothesItem");
import clothesData = require("./data.json");

//Main Variables
const app = express();
const PORT = 3000;

dotenv.config();

//Middleware
app.use(cors());
app.use(express.json());

//Update Clothes
app.patch("/data/:id", async (request, response) => {
    try {
        const clothes = await ClothesItem.findOneAndUpdate(
            {id:Number(request.params.id)},
            request.body,
            {new:true, runValidators:true}
        );

        if(!clothes) {
            response.status(404).json({message: "Clothes not found"});
        }
        else {
            response.json(clothes);
        }
    }
    catch (error){
        response.status(400).json({message: "Error updating"});
    }
});

//Delete Clothes
app.delete("/data/:id", async (request, response) => {
    try {
        const clothes = await ClothesItem.findOneAndDelete({
            id: Number(request.params.id)
        });

        if(!clothes){
            response.status(404).json({message: "Could not get clothes"});
        }
        else {
            response.json({message: "Clothes were deleted"});
        }
    }

    catch(error){
        response.status(500).json({message: "Error deleting clothes"});
    }
});

//Add Clothes
app.post("/data", async(request, response) => {
    try {
        const newClothes = new ClothesItem(request.body);
        await newClothes.save();

        response.status(201).json(newClothes);
    }
    catch (error) {
        response.status(400).json({message: "Error adding clothes"});
    }
});

//Get Clothes
app.get("/data", async (request, response) => {
    try {
        const clothes = await ClothesItem.find();
        response.json(clothes);
    }
    catch (error) {
        response.status(500).json({message: "Error finding clothes"});
    }
});

//Database Connection
mongoose.connect(process.env.MONGO_URI!)
    .then(async() => {
        console.log("Connected to MongoDB");
        
        const clothesCount = await ClothesItem.countDocuments();
        if(clothesCount === 0) {
            await ClothesItem.insertMany(clothesData);
            console.log("50 clothes added");
        }
        else {
            console.log("Clothes already exist");
        }
        
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error);
    });