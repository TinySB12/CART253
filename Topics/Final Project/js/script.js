/**
 * Final Project
 * 
 * Farmer's Grind
 * Saba B.
 * 
 * 
 * The game follows a farmer who has to farm, collect its crops, sell them at the market and make money—
 * so it can keep paying its slowly rising rent. The game should have a minimum of three locations.
 * 
 * - Home location where farmer skips to the next day (Not prioritized.)
 * - Market where you buy seeds and sell crops
 * - Farm where you plant seeds and harvest them
 * 
 * The stakes of the game is the slowly rising rent as time goes. (Not prioritized.)
 * 
 * Main systems I want to include:
 * - An inventory system (using an array to do this)
 * - Different crops. (Will simplify by giving different crops a different type,
 * so that the same function can grow each one of them differently.)
 * - A pause option. (Not prioritized.)
 * 
 * FUTURE EDIT: Due to time restrictions and my own limitations with other projects, after discussing this with my prof,
 * the market and the home location will not be implemented unless I find the time for them.
 * This project is functional as a farming game where you plant and harvest, however there is unfortunately no cycle nor
 * method to gain new seeds to plant. Hopefully I can change this before submission :(
 * 
 */

"use strict";

// Determines that the game has started.
let gameState = "start";

// Sets menu status to closed
let menuOpen = false;

// Inventory that will hold the products
let inventory = [
    {type: "seed", crop: "tomato", quantity: 10},
    {type: "seed", crop: "carrot", quantity: 3},
    {type: "seed", crop: "lettuce", quantity: 4}
];

// The player's properties
let farmer = {
    x: 100,
    y: 85,
    speed: 3,
    nearestObject: null
};

// The money you start with
let money = 800;

let selectedSeed = "tomato";

// My farm and its plots + their properties
let farm = {

    plot1: {
        x: 250,
        y: 50,
        w: 150,
        h: 150,
        type: "plot",
        status: ["unlocked", "empty"],
        crop: null,
        growth: 0
    },

    plot2: {
        x: 450,
        y: 50,
        w: 150,
        h: 150,
        type: "plot",
        status: ["locked", "empty"],
        crop: null,
        price: 150,
        growth: 0
    },

    plot3: {
        x: 250,
        y: 250,
        w: 150,
        h: 150,
        type: "plot",
        status: ["locked", "empty"],
        crop: null,
        price: 250,
        growth: 0
    },
    
    plot4: {
        x: 450,
        y: 250,
        w: 150,
        h: 150,
        type: "plot",
        status: ["locked", "empty"],
        crop: null,
        price: 350,
        growth: 0
    },

    
}

// My market
// NOTE: Due to time restrictions, this part of the code has not been used.
let market = {
    x: null,
    y: null,
    type: "market",
    items: ["tomato seeds", "carrot seeds", "lettuce seeds"]
}

// My home
// NOTE: Due to time restrictions, this part of the code has not been used.
let home = {
    x: null,
    y: null,
    type: "home"
}

// My crops
let crop = {

    tomato: {
        type: "tomato",
        status: ["thirsty","unFerted"],
        value: 30,
        growSpd: 500
    },

    carrot: {
        type: "carrot",
        status: ["thirsty","unFerted"],
        value: 25,
        growSpd: 630
    },

    lettuce: {
        type: "lettuce",
        status: ["thirsty","unFerted"],
        value: 50,
        growSpd: 920
    }
} 

// My setup (haven't had to add anything to it yet)
function setup() {
    createCanvas(700,500);
}

// Draws the game
function draw() {

    drawFarm();

    growCrop();
    

    // Farmer can only move if no menu is open :)
    if (menuOpen === false) {
        moveFarmer();
    }

    // Resets the nearest object to null for increased accuracy
    farmer.nearestObject = null;
    
    checkPlot(farm.plot1);
    checkPlot(farm.plot2);
    checkPlot(farm.plot3);
    checkPlot(farm.plot4);

    drawFarmer();

    drawInventory();
    drawMoney();

    drawInteractionMenu();
    
}

// Draw the farmer
function drawFarmer(){


    // Farmer's Hat!
    push();
    noStroke();
    rectMode(CENTER);
    fill(201, 134, 75);
    rect(farmer.x, farmer.y - 20, 20, 5);
    rect(farmer.x, farmer.y - 20, 10, 15);
    pop();

    // Farmer's head!
    push();
    noStroke();
    rectMode(CENTER);
    fill(240, 189, 144);
    rect(farmer.x, farmer.y - 15, 10);
    pop();


    // Farmer's body
    push();
    noStroke();
    rectMode(CENTER);
    fill(0, 0, 200);
    rect(farmer.x, farmer.y, 25);
    pop();

    if (farmer.nearestObject !== null) {

        push();
        fill(255);
        noStroke();
        textSize(14);
        textAlign(CENTER);
        text("Press E to interact", farmer.x, farmer.y - 40);
        pop();

    }


}

// The farm map. You start here!
function drawFarm(){
    background("green");
    
    //road
    push();
    noStroke();
    fill(242, 216, 162);
    rect(50, 0, 100, height);
    rect(100, 200, 500, 50);
    rect(400, 50, 50, 350);
    pop();

    // draw the individual plots
    drawPlot(farm.plot1);
    drawPlot(farm.plot2);
    drawPlot(farm.plot3);
    drawPlot(farm.plot4);


}


// Function to draw the different plots!
function drawPlot(plot) {

    push();
    noStroke();

    // Locked Plot
    if (plot.status.includes("locked")) {

        // The soil
        fill(65, 45, 35);
        rect(plot.x, plot.y, plot.w, plot.h);

        // $ sign for purchase
        fill(255);
        textSize(50);
        textAlign(CENTER, CENTER);
        text("$", plot.x + plot.w/2, plot.y + plot.h/2);

    }

    // Empty Plot
    else if (plot.status.includes("empty")) {

        // The soil
        fill(112, 77, 58);
        rect(plot.x, plot.y, plot.w, plot.h);

    }

    // Planted Plot
    else if (plot.status.includes("planted")) {

        // The soil
        fill(112, 77, 58);
        rect(plot.x, plot.y, plot.w, plot.h);

        // crop's grow time (for specific crop)
        let growTime = crop[plot.crop].growSpd;

        // Calculates growth percentage
        let growPercentage = plot.growth / growTime;

        // First Stage: seeds
        if (growPercentage < 0.5) {

            fill(210, 190, 145);
            noStroke();

            let speckleX = 20;
            let speckleY = 23;

            // Loop to draw little pale speckles on the plot soil. Might adjust. (SO many for loops)
            for (let i = 0; i < 12; i++) {

                rect(
                    plot.x + speckleX,
                    plot.y + speckleY,
                    4,
                    4
                );

                speckleX += 35;

                // Move to the next row
                if (i === 3 || i === 7 || i === 11) {

                    speckleX = 20;
                    speckleY += 43;

                }

            }

        }

        // Second Stage: Vines
        else if (growPercentage < 1) {

            stroke(50, 150, 50);
            strokeWeight(5);
            noFill();

            let vineX = 20;
            let vineY = 23;

            // Loop to draw the vines
            for (let i = 0; i < 12; i++) {

            
                rect(
                    plot.x + vineX,
                    plot.y + vineY,
                    2,
                    7
                );

                vineX += 35;

                // Move to the next row
                if (i === 3 || i === 7 || i === 11) {

                    vineX = 22;
                    vineY += 43;

                }


            }
        }

        // Final Stage: Fully Grown!
        else {

            // Set the crop color based on which crop it is
            if (plot.crop === "tomato") {
                fill(200, 50, 50);
            }

            else if (plot.crop === "carrot") {
                fill(255, 140, 0);
            }

            else if (plot.crop === "lettuce") {
                fill(70, 180, 70);
            }

            noStroke();

            let cropX = 18;
            let cropY = 23;

            // Loop to draw the fully grown crops
            for (let i = 0; i < 12; i++) {

                rect(
                    plot.x + cropX,
                    plot.y + cropY,
                    10,
                    10
                );

                cropX += 35;

                // Move to the next row
                if (i === 3 || i === 7 || i === 11) {

                    cropX = 18;
                    cropY += 43;

                }



            }


        }

    }

    pop();

}

// Function to grow my crops
function growCrop() {

    // For loop to check every plot
    for (let i = 1; i <= 4; i++) {

        let plot;

        // determines which plot is which
        if (i === 1) {
            plot = farm.plot1;
        }
        else if (i === 2) {

            plot = farm.plot2;
        }
        else if (i === 3) {

            plot = farm.plot3;
        }
        else if (i === 4) {

            plot = farm.plot4;
        }

        if(plot.status.includes("planted")) {

            let growTime = crop[plot.crop].growSpd;

            if(plot.growth < growTime) {

                plot.growth += 1;

            }
        }
    }

    

}

// Function to select which seed to plant
function seedSelect(cropName) {


    let seedFound = false;

    // Check every item in the inventory
    for (let i = 0; i < inventory.length; i++) {

        // fancy way to not have to write brackets every time
        let item = inventory[i];

        // check if the item we have is a seed and what we want to select
        if (item.type === "seed" && item.crop === cropName) {

            seedFound = true;

            // check if you HAVE seeds
            if (item.quantity > 0) {

                selectedSeed = cropName;
                console.log("Selected " + cropName + " seeds!");

         
            }
        }
    }

    // in case no seeds are found
    if (seedFound === false) {

        // these logs are mainly for me to keep track of the code functioning
        console.log("You don't have " + cropName + " seeds!");

    }


}


// function to plant seeds
function plantSeed(plot){

    // Checks if plot is unlocked and empty
    if(plot.status.includes("unlocked") && plot.status.includes("empty")){

        // .find() is a method to search through the array and find the first object in it that matches the specific condition
        // you're looking for. "item" is a parameter for each item being checked. => is also known as an arrow function.
        // What is does is that it takes our specific parameter (item) to the instruction we want to apply to it (check if it's a seed!)
        let seed = inventory.find(item => item.type === "seed" && item.crop === selectedSeed);

        if(seed === undefined){

            console.log("No " + selectedSeed + " seeds to plant!");
            
        } else {

            // plants the seed
            plot.crop = seed.crop;

            // Resets growth
            plot.growth = 0;

            // Changes plot status from empty to planted.
            plot.status[1] = "planted";

            // Removes one seed from seed quantity
            seed.quantity -= 1;

            // checks the index number of the seed to splice by 1.
            if(seed.quantity <= 0){

                inventory.splice(inventory.indexOf(seed), 1);

            }

            console.log("Seed planted!");

        }

    }
}


// Function to harvest crops
function harvestCrop(plot) {

    // check if plot has been planted already
    if (plot.status.includes("planted")) {

        // make growTime equal to the specific crop's growspeed
        let growTime = crop[plot.crop].growSpd;

        // check if it has fully grown and is ready for harvest
        if (plot.growth >= growTime) {

            // Check if the crop already exists in inventory
            let harvestedCrop = inventory.find(item =>
                item.type === "crop" && item.crop === plot.crop
            );

            // Add a new item if it doesn't exist!
            if (harvestedCrop === undefined) {

                inventory.push({
                    type: "crop",
                    crop: plot.crop,
                    quantity: 12
                });

            }

            // or else stack it
            else {

                harvestedCrop.quantity += 12;

            }

            console.log("Crop harvested!");

            // Reset plot back to empty
            plot.status[1] = "empty";
            plot.crop = null;
            plot.growth = 0;

        }

    }

}

// Function to display your money
function drawMoney() {

    push();

    // Black box
    fill(0);
    noStroke();
    rect(width - 100, 10, 80, 30, 50);

    // Text showing the money amount
    fill(0, 255, 0);
    textSize(15);
    textAlign(CENTER, CENTER);
    text("$" + money, width - 60, 25);

    pop();

}

// Function to display your inventory
function drawInventory(){

    push();
    rectMode(CENTER);

    // The black bar
    fill(0);
    rect(width/2, height - 50, 450, 50, 50);

    // Inventory slots
    for (let i = 0; i < 6; i++) {

        fill(80);

        if (i < inventory.length && 
        inventory[i].type === "seed" && 
        inventory[i].crop === selectedSeed) {

        stroke(255, 255, 0);
        strokeWeight(3);

    } else {

        stroke(255);
        strokeWeight(1);

    }

        let slotX = width/2 - 160 + i * 65;
        let slotY = height - 50;

        rect(slotX, slotY, 55, 40, 10);

        // Draw inventory items
        if (i < inventory.length) {

            let item = inventory[i];

            // Different colors for each crop
            if (item.crop === "tomato") {
                fill(200, 50, 50);
            }

            else if (item.crop === "carrot") {
                fill(255, 140, 0);
            }

            else if (item.crop === "lettuce") {
                fill(70, 180, 70);
            }

            noStroke();

            // Draw harvested crops!
            if (item.type === "crop") {

                ellipse(slotX, slotY, 25, 25);

            }

            // Draw seeds as bags
            else if (item.type === "seed") {

                fill(170, 120, 70);
                rect(slotX, slotY, 25, 25, 4);

                // Colored center of the seed bag
                if (item.crop === "tomato") {
                    fill(200, 50, 50);
                }

                else if (item.crop === "carrot") {
                    fill(255, 140, 0);
                }

                else if (item.crop === "lettuce") {
                    fill(70, 180, 70);
                }

                ellipse(slotX, slotY, 12, 12);

            }

            // Quantity
            push();
            fill(255);
            stroke(0);
            strokeWeight(2);
            textSize(14);
            textWeight(600);
            textAlign(CENTER);
            text(item.quantity, slotX, slotY + 20);
            pop();

        }

    }

    pop();

}

// Checks if farmer is close enough to each plot so it can interact with it.
function checkPlot(plot){
    let d = dist(
        farmer.x,
        farmer.y,
        plot.x + plot.w/2,
        plot.y + plot.h/2
    );

    if(d < 100){
        console.log("Interact distance!");
        farmer.nearestObject = plot;
    }
}

// Moves farmer using the arrow keys
function moveFarmer(){
    if(keyIsDown(LEFT_ARROW)){
        farmer.x -= farmer.speed;
    }
    if(keyIsDown(RIGHT_ARROW)){
        farmer.x += farmer.speed;
    }
    if(keyIsDown(UP_ARROW)){
        farmer.y -= farmer.speed;
    }
    if(keyIsDown(DOWN_ARROW)){
        farmer.y += farmer.speed;
    }
}

// Draws different interaction menus
function drawInteractionMenu(){

    if(menuOpen){

        push();

        fill(255);
        stroke(0);
        rect(20, 20, 200, 160);

        noStroke();
        fill(0);
        textSize(18);
        textAlign(CENTER);
        text("INTERACT", 120, 50);

        textSize(14);

        if (farmer.nearestObject.status.includes("locked")) {

            text("Purchase plot", 120, 85);

            text(
                "$" + farmer.nearestObject.price + " Press P to purchase!",
                120,
                110
            );

        }

        else if (farmer.nearestObject.status.includes("empty")) {

            text("Empty plot", 120, 85);
            text("Press F to plant seeds", 120, 105);

            textSize(11);
            text("1 for tomato, 2 for carrot, 3 for lettuce", 120, 125);

        }

        else if (farmer.nearestObject.status.includes("planted")) {

            let growTime = crop[farmer.nearestObject.crop].growSpd;

            text("Planted plot", 120, 75);
            text(farmer.nearestObject.crop + " planted!", 120, 95);

            if (farmer.nearestObject.growth >= growTime) {

                text("Crop ready to harvest!", 120, 120);
                text("Press H to harvest", 120, 140);

            }

            else {

                text("Crop growing...", 120, 120);

            }

        }

        text("Press E to close", 120, 170);

        pop();

    }

}

// Function for purchasing objects
function purchase(object){

    // Checks if object is plot
    if (object.type === "plot"){

        // Checks if the plot is locked and needs to be purchased
        if (object.status.includes("locked")) {

            // Checks if you have more money than the price or equal amount of money to the price
            if (money >= object.price) {

                money -= object.price;
                object.status[0] = "unlocked";

                console.log("Plot purchased!");

            }

            // Checks if you have less money
            else if (money < object.price) {

                console.log("Not enough money!");

            }

        }

    }

}
        

// Detects what the player is interacting with. Not helping with the game's function atm but its helping me keep track.
function interactWith() {

    if (farmer.nearestObject.type === "plot") {

        if (farmer.nearestObject.status.includes("locked")) {
            console.log("This plot can be purchased!");
        }

        else if (farmer.nearestObject.status.includes("empty")) {
            console.log("This plot is empty!");
        }

        else if (farmer.nearestObject.status.includes("planted")) {
            console.log("This plot has been planted!");
        }

    }

}

function keyPressed() {

    // Open and close interaction menu
    if (key === "e") {

        if (menuOpen === false) {

            if (farmer.nearestObject === null) {
                console.log("Nothing nearby!");
            }

            else {
                menuOpen = true;
                interactWith();
            }

        }

        else {
            menuOpen = false;
        }

    }

    // Seed select controls
    if (key === "1") {
       seedSelect("tomato");
    }

    if (key === "2") {
       seedSelect("carrot");
    }

    if (key === "3") {
       seedSelect("lettuce");
    }

    // Control for purchasing objects (will adjust later for the market too)
    if (key === "p" && menuOpen === true) {

        if (farmer.nearestObject === null) {
            console.log("Nothing to purchase!");
        }

        else {
            purchase(farmer.nearestObject);
        }

    }

    // Control for harvesting crops
    if (key === "h" && menuOpen === true) {

      if (farmer.nearestObject === null) {
           console.log("Nothing to harvest!");
        }

      else {
           harvestCrop(farmer.nearestObject);
        }

}

    // Control for planting seed
    if (key === "f" && menuOpen === true) {

    if (farmer.nearestObject === null) {
        console.log("No where to plant!")

    } else {
        plantSeed(farmer.nearestObject);
    }

}

}