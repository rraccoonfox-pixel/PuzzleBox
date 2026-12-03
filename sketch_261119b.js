// Slide Puzzle Image
// The Coding Train / Daniel Shiffman
// https://thecodingtrain.com/CodingChallenges/165-slide-puzzle.html
// https://youtu.be/uQZLzhrzEs4

// Image: https://editor.p5js.org/codingtrain/sketches/o_ljlLilZ
// Video: https://editor.p5js.org/codingtrain/sketches/YnLX7bGwW
// Canvas: https://editor.p5js.org/codingtrain/sketches/MVCd9trLw


// Source image to chop up
let source;
let pictures = [];
//current website version
let currentVersion = 1;

// Tiles configuration
let tiles = [];
let cols = 3;
let rows = 3;
let w, h;

// Order of tiles
let board = [];

// Counts successful player moves
let validMoves = 0;
// Controls whether puzzle sounds are enabled
let soundEnabled = true;
// Version 4 uses mouse dragging by default
let v4ControlMode = "mouse";

// Remember where the mouse drag starts
let dragStartX = 0;
let dragStartY = 0;

// Sound effect for successful puzzle moves
let moveSound = new Audio("move.mp3");
// Sound played when the puzzle is completed
let winSound = new Audio("win.mp3");


// Background music for Version 4
let backgroundMusic = new Audio("music.mp3");

// Repeat the music when it ends
backgroundMusic.loop = true;

// Set a comfortable music volume
backgroundMusic.volume = 0.3;

// Music is disabled by default
let musicEnabled = false;


// Prevent the win sound from playing repeatedly
let winHandled = false;
// Track the current puzzle picture in Version 4
let v4PictureNumber = 4;




















// Count registration attempts
let registrationAttempt = 0;

// Store different fictional registration errors
let registrationErrors = [
  {
    title: "Oops!",
    message: "Something went wrong. Please try again later."
  },
  {
    title: "Server Error!",
    message: "Our servers are temporarily unavailable."
  },
  {
    title: "Connection Lost!",
    message: "Please check your internet connection."
  },
  {
    title: "System Maintenance!",
    message: "Registration is temporarily unavailable due to maintenance."
  },
  {
    title: "Unexpected Error!",
    message: "We couldn't process your request. Please try again later."
  },
  {
    title: "Too Many Requests!",
    message: "Please wait before trying to register again."
  },
  {
    title: "Update Required!",
    message: "Account registration will be available in a future update."
  }
];






















// Loading puzzle images
function preload() {
for (let i = 1; i <= 7; i++) {
  pictures.push(loadImage("picture" + i + ".png"));
}
source = pictures[currentVersion - 1];
}

function setup() {

// Places the puzzle canvas inside the HTML container
let canvas = createCanvas(400, 400);
canvas.parent ("puzzle-container");

  source.resize(400, 400);
  // pixel dimensions of each tiles
  w = width / cols;
  h = height / rows;
  createPuzzle();
  
  // Remove the last tile
  tiles.pop();
  board.pop();
  // -1 means empty spot
  board.push(-1);
  
  // Shuffle the board
  simpleShuffle(board);
  //connect the start button to the restart function
  select("#restart-button").mousePressed(restartPuzzle);
  select("#how-to-play-button").mousePressed(openHowToPlay);
  select("#got-it-button").mousePressed(closeHowToPlay);
  select("#confirm-update-button").mousePressed(confirmUpdate);
  // Open Settings when the gear button is clicked
select("#settings-button").mousePressed(openSettings);

// Close Settings when the X button is clicked
select("#settings-close-button").mousePressed(closeSettings);

// Connect the reference picture toggle button
select("#reference-toggle-button").mousePressed(toggleReference);
// Connect the Sound Effects toggle button
select("#sound-toggle-button").mousePressed(toggleSound);
// Connect the Background Music toggle button

// Open What's New when the button is clicked
select("#whats-new-button").mousePressed(openWhatsNew);

// Close What's New when GOT IT is clicked
select("#whats-new-got-it-button").mousePressed(closeWhatsNew);







// Close the registration offer and load the next puzzle
select("#registration-no").mousePressed(function() {

  select("#registration-popup").hide();

  nextV4Puzzle();

});

// Show a different error after each registration attempt
select("#registration-yes").mousePressed(function() {

  // Choose the current error message
  let error = registrationErrors[registrationAttempt];

  // Change the error title and description
  select("#registration-error-title").html(error.title);
  select("#registration-error-message").html(error.message);

  // Count the registration attempt
  registrationAttempt++;

  // Start again after the last error
  if (registrationAttempt >= registrationErrors.length) {
    registrationAttempt = 0;
  }

  // Hide the registration offer
  select("#registration-offer").hide();

  // Show the registration error
  select("#registration-error").show();

});

// Close the error and load the next puzzle
select("#registration-error-close").mousePressed(function() {

  select("#registration-popup").hide();

  nextV4Puzzle();

});




// Connect the bottom advertisement button
select("#bottom-ad-close").mousePressed(function() {
  let ad = select("#v4-bottom-ad img");

  if (ad.attribute("src") === "Sheep.png") {
    ad.attribute("src", "Food.png");
  } else {
    ad.attribute("src", "Sheep.png");
  }
});

// Connect the first right advertisement button
select("#right-ad-close").mousePressed(function() {
  let ad = select("#v4-right-ads img");

  if (ad.attribute("src") === "Shampoo1.png") {
    ad.attribute("src", "Off.png");
  } else {
    ad.attribute("src", "Shampoo1.png");
  }
});

// Connect the second right advertisement button
select("#second-ad-close").mousePressed(function() {
  let ad = select("#v4-second-ad img");

  if (ad.attribute("src") === "Energy.png") {
    ad.attribute("src", "Shampoo2.png");
  } else {
    ad.attribute("src", "Energy.png");
  }
});

// Switch between mouse and WASD controls in Version 4
select("#v4-control-toggle").mousePressed(function() {
  if (v4ControlMode === "mouse") {
    v4ControlMode = "wasd";
  } else {
    v4ControlMode = "mouse";
  }

  // Show the selected control mode
  select("#v4-control-toggle").html(v4ControlMode.toUpperCase());
});

// Connect the background music toggle button
select("#v4-music-toggle").mousePressed(function() {

  // Switch music ON or OFF
  musicEnabled = !musicEnabled;

  if (musicEnabled) {
    // Start playing music
    backgroundMusic.play().then(function() {
      select("#v4-music-toggle").html("ON");
    }).catch(function(error) {
      musicEnabled = false;
      select("#v4-music-toggle").html("OFF");
      console.error("Music playback error:", error);
    });

  } else {
    // Pause the background music
    backgroundMusic.pause();
    select("#v4-music-toggle").html("OFF");
  }
});
}

// Swap two elements of an array
function swap(i, j, arr) {
  let temp = arr[i];
  arr[i] = arr[j];
  arr[j] = temp;
}

// Pick a random spot to attempt a move
// This should be improved to select from only valid moves
function randomMove(arr) {
  let r1 = floor(random(cols));
  let r2 = floor(random(rows));
  move(r1, r2, arr);
}

// Shuffle the board
function simpleShuffle(arr) {
  for (let i = 0; i < 100000; i++) {
    randomMove(arr);
  }
}

// Move based on click
function mousePressed() {

    // Save the starting position for dragging in Version 4
  if (currentVersion === 4) {
    dragStartX = mouseX;
    dragStartY = mouseY;
    return;
  }

  // Mouse controls are disabled in Version 3
  if (currentVersion === 3) {
    return;
  }

  // ignore clicks outside of the puzzle 
  if (mouseX < 0 || mouseX >= width || mouseY < 0 || mouseY >= height) {
    return;
  }
  let i = floor(mouseX / w);
  let j = floor(mouseY / h);
  
  //count only successful player moves
  if (move(i,j,board)) {
    validMoves++;
    if (validMoves === 5 && currentVersion < 3) {
      updateMessage();
      // игрок сделал ровно четыре успешных хода и текю версия меньше 4
     select("#update-popup").style("display", "flex");
    }
    select("#move-count").html(validMoves);
  }
}


function mouseReleased() {
    // Stop puzzle movements after winning
  if (currentVersion === 4 && winHandled) {
    return;
  }


  // Dragging works only in Version 4 with mouse controls
  if (currentVersion !== 4 || v4ControlMode !== "mouse") {
    return;
  }

  // Ignore clicks outside the puzzle
  if (dragStartX < 0 || dragStartX >= width ||
      dragStartY < 0 || dragStartY >= height) {
    return;
  }

  // Calculate how far the mouse moved
  let distance = dist(dragStartX, dragStartY, mouseX, mouseY);

  // Ignore clicks and very short drags
  if (distance < 20) {
    return;
  }

  // Find the tile where dragging started
  let i = floor(dragStartX / w);
  let j = floor(dragStartY / h);

  
  
  
  // Find the empty space
let blank = findBlank();
let blankCol = blank % cols;
let blankRow = floor(blank / cols);

// Find the direction of the mouse drag
let dragX = mouseX - dragStartX;
let dragY = mouseY - dragStartY;

// Check if the drag points toward the empty space
let correctDirection =
  (blankCol > i && dragX > 20 && abs(dragX) > abs(dragY)) ||
  (blankCol < i && dragX < -20 && abs(dragX) > abs(dragY)) ||
  (blankRow > j && dragY > 20 && abs(dragY) > abs(dragX)) ||
  (blankRow < j && dragY < -20 && abs(dragY) > abs(dragX));

// Ignore dragging in the wrong direction
if (!correctDirection) {
  return;
}
  
  
  // Count a successful drag and play its sound
if (move(i, j, board)) {
  validMoves++;
  select("#move-count").html(validMoves);
  playMoveSound();
}
}




function playMoveSound() {
  // Play only in Version 3 when sound is enabled
  // Play move sounds in Version 3 and Version 4
if ((currentVersion === 3 || currentVersion === 4) && soundEnabled) {
    moveSound.currentTime = 0;
    moveSound.play().catch(function(error) {
      console.error("Sound error:", error);
    });
  }
}

function keyPressed() {

    // Stop keyboard movements after winning
  if (currentVersion === 4 && winHandled) {
    return;
  }
// WASD always works in V3 and is optional in V4
if (currentVersion !== 3 &&
    !(currentVersion === 4 && v4ControlMode === "wasd")) {
  return;
}
  // Do not move tiles while a popup is open v3
  if (
    select("#whats-new-popup").style("display") === "flex" ||
    select("#settings-popup").style("display") === "flex" ||
    select("#how-to-play-popup").style("display") === "flex" ||
    select("#update-popup").style("display") === "flex" ||
    select("#updating-screen").style("display") === "flex"
  ) {
    return;
  }

//find the empty space
let blank = findBlank() ;
let blankCol =blank % cols;
let blankRow = floor(blank / cols);
//start from the empty space
let i = blankCol;
let j = blankRow;

//choose a title based on the pressed key
if (keyCode === 87) { // w- up
  j++;
} else if (keyCode ===83) { //s - down
  j--;
} else if (keyCode === 65) { // a -left
  i++;
} else if (keyCode === 68) { // d - right
  i--;
} else {
  return;
}
// ignore moves outside the puzzle
if (i < 0 || i>= cols || j < 0 || j >= rows) {
  return;
}
if (move(i,j, board)) {
  validMoves++
  select("#move-count").html(validMoves);
  // Play the tile movement sound
  playMoveSound();

  // Require Version 4 after 6 successful moves
  if (currentVersion === 3 && validMoves === 6) {
    updateMessage();
    select("#update-popup").style("display", "flex");
}
}


}
function draw() {
  background(0);

  // Draw the current board
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let index = i + j * cols;
      let x = i * w;
      let y = j * h;
      let tileIndex = board[index];
      if (tileIndex > -1) {
        let img = tiles[tileIndex].img;
        image(img, x, y, w, h);
      }
    }
  }
  
  // Show it as grid
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x = i * w;
      let y = j * h;
      strokeWeight(2);
      noFill();
      rect(x, y, w, h);
    }
  }
  
  // Play the victory sound only once in Version 4
if (currentVersion === 4 && isSolved() && !winHandled) {
  winHandled = true;

  winSound.currentTime = 0;
  winSound.play().catch(function(error) {
    console.error("Victory sound error:", error);
  });
  
// Show the registration offer after winning
setTimeout(function() {

  // Reset the registration window
  select("#registration-offer").show();
  select("#registration-error").hide();

  // Open the registration popup
  select("#registration-popup").style("display", "flex");

}, 2000);
}
}

// Check if solved
function isSolved() {
  for (let i = 0; i < board.length-1; i++) {
    if (board[i] !== tiles[i].index) {
      return false;
    }
  }
  return true;
}

// Swap two pieces
function move(i, j, arr) {
  let blank = findBlank();
  let blankCol = blank % cols;
  let blankRow = floor(blank / rows);
  
  // Double check valid move
  if (isNeighbor(i, j, blankCol, blankRow)) {
    swap(blank, i + j * cols, arr);
  
    return true; // перемещение произошло
  }
  return false;  // перемещение не произошло
}

// Check if neighbor
function isNeighbor(i, j, x, y) {
  if (i !== x && j !== y) {
    return false;
  }

  if (abs(i - x) == 1 || abs(j - y) == 1) {
    return true;
  }
  return false;
}


// Probably could just use a variable
// to track blank spot
function findBlank() {
  for (let i = 0; i < board.length; i++) {
    if (board[i] == -1) return i;
  }
}

class Tile {
  constructor(index, img) {
    this.index = index;
    this.img = img;
  }
}
// restarts the current puzzle
function restartPuzzle() {


    // Prevent restarting while the registration offer is pending
  if (currentVersion === 4 && winHandled) {
    return;
  } 
  simpleShuffle(board);
  validMoves = 0;
  select("#move-count").html(validMoves);
}
// show the correct update message

function updateMessage() {
  if (currentVersion === 1) {
    select("#update-message").html(
      "Your puzzle experience needs an upgrade. It's time for more colors!"
    );
  } else if (currentVersion === 2) {
    select("#update-message").html(
      "Apparently, minimalism is trending now."
    );
  } else if (currentVersion === 3) {
  select("#update-message").html(
    "An important update is available. We're making some changes to improve your PuzzleBox experience."
  );
}
  }

 // Open the How to Play modal
  function openHowToPlay() {
  select("#how-to-play-popup").style("display", "flex");
}
  // Close the How to Play modal
  function closeHowToPlay() {
    select("#how-to-play-popup").hide();
}
//open settings window
function openSettings() {
  select("#settings-popup").style("display", "flex");
}
// Close the Settings window
function closeSettings() {
  select("#settings-popup").hide();
}
// Open the What's New window

function openWhatsNew() {
  if (currentVersion === 4) {
  select("#whats-new-version").html(
    "VERSION 4.0 - IMPORTANT UPDATE"
  );

  select("#whats-new-description").html(`
    <p><strong>We're getting a little more commercial!</strong></p>
    <p><strong>New Interface!</strong> Enjoy our fresh, redesigned look.</p>
    <p><strong>New Sliding Controls!</strong> Slide tiles with your mouse or switch to WASD in Settings.</p>
    <p><strong>Background Music!</strong> Turn it on or off whenever you want.</p>
    <p><strong>More Ads!</strong> We've added advertisements because, well... we need to make money somehow.</p>
  `);

 } else if (currentVersion === 3) {
    select("#whats-new-version").html(
      "VERSION 3.0 - MINIMALISM UPDATE"
    );

    select("#whats-new-description").html(`
      <p>Minimalism is trending, so we simplified everything. Fewer colors, fewer distractions, and a cleaner look.</p>

      <p>Many games use WASD controls, so we decided to follow the trend. You can now move the puzzle tiles using W, A, S, and D.</p>

      <p>We've also added sound effects to make every move feel more satisfying. You can turn them off in Settings.</p>
    `);
  } else {
    select("#whats-new-version").html(
      "VERSION 2.0 - COLOR UPDATE"
    );

    select("#whats-new-description").html(
      "<p>A brighter interface, new colors, and a reference picture to help you solve the puzzle.</p>"
    );
  }

  select("#whats-new-popup").style("display", "flex");
}


// Close the What's New window
function closeWhatsNew() {
  select("#whats-new-popup").hide();
}
// Show or hide the reference picture
function toggleReference() {
  let reference = select("#reference-box");
  let button = select("#reference-toggle-button");

  if (reference.style("display") === "none") {
    reference.style("display", "block");
    button.html("ON");
  } else {
    reference.style("display", "none");
    button.html("OFF");
  }
}
function toggleSound() {
  // Switch sound between ON and OFF
   soundEnabled = !soundEnabled;

   // Update the button text
    if (soundEnabled) {
    select("#sound-toggle-button").html("ON");
  } else {
    select("#sound-toggle-button").html("OFF");
  }
}
function createPuzzle() {
  // Chop up source image into tiles
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x = i * w;
      let y = j * h;
      let img = createImage(w, h);
      img.copy(source, x, y, w, h, 0, 0, w, h);
      let index = i + j * cols;
      board.push(index);
      let tile = new Tile(index, img);
      tiles.push(tile);
    }
  }
}

// Changes the puzzle image when the website updates
function updatePuzzle() {
 
 // Set the puzzle size for each version
let puzzleSize = currentVersion === 3 ? 500 :
                 currentVersion === 4 ? 350 : 400;

  // Resize the canvas and the puzzle image
  resizeCanvas(puzzleSize, puzzleSize);

  source = pictures[currentVersion - 1];
  source.resize(puzzleSize, puzzleSize);

  // Update the tile dimensions
  w = width / cols;
  h = height / rows;


  // Clear the old puzzle
  tiles = [];
  board = [];

  // Create tiles from the new image
  createPuzzle();

  // Make one empty space
  tiles.pop();
  board.pop();
  board.push(-1);

  // Shuffle the new puzzle
  simpleShuffle(board);

  // Reset the move counter
  validMoves = 0;
  select("#move-count").html(validMoves);
}















function updateVersionContent() {
  // Update the version number
  select("#version-label").html("V" + currentVersion + ".0");

  // Show the correct reference image
  select("#reference-box img").attribute(
    "src",
    "picture" + currentVersion + ".png"
  );

  // Change the game title and instructions
  if (currentVersion === 3) {
    select("#game-box h2").html("A new way to play");

    select("#how-to-play-instructions").html(
      "Use W, A, S, and D to move the tiles. Arrange the tiles to complete the picture."
    );
  } else {
    select("#game-box h2").html("Make the picture whole");

    select("#how-to-play-instructions").html(
      "Click a tile next to the empty space to move it. Arrange the tiles to complete the picture."
    );
  }
}














function confirmUpdate() {
  // Close the update popup
  select("#update-popup").hide();

 //Show which version is beiong installed
 let nextVersion = currentVersion +1;  //сохраняет этот номер = определяем след версию

// Show a different installation message for each update
if (nextVersion === 2) {
  select("#install-description").html(
    "We made everything colorful because we think fun should be loud."
  );
} else if (nextVersion === 3) {
  select("#install-description").html(
    "Removing unnecessary colors. Installing minimalism..."
  );
}
else if (nextVersion === 4) {
  select("#install-description").html(
    "Installing important improvements. Please wait..."
  );
}

 select("#installing-title").html(
  "INSTALLING VERSION " + nextVersion + ".0"  
 );  
 //собирает надпись из текста и номера.


  // Show the installing screen
  select("#updating-screen").style("display", "flex");

  
  // Set installation time
  let updateTime;

  // Show percentage counter for Version 3
  let percent = select("#install-percent");
  let loader = select(".loader");

  if (currentVersion === 2) {
    loader.hide();
    percent.show();
    percent.html("0%");

    let progress = 0;

    let percentTimer = setInterval(function() {
      progress += 5;
      percent.html(progress + "%");

      if (progress >= 100) {
        clearInterval(percentTimer);
      }
    }, 100);
  } else {
    loader.show();
    percent.hide();
     // Restart the loading animation
  let bar = document.querySelector(".loader");
  bar.style.animation = "none";
  void bar.offsetWidth;
  bar.style.animation = "";
  }

  // Versions 2 and 4 take 10 seconds to install
if (currentVersion === 1 || currentVersion === 3) {
  updateTime = 10000;
} else {
  updateTime = 2000;
}

  
  // Install the next version
 
setTimeout(function() {
  console.log("Update timer finished");

  try {
    // Move to the next version
    currentVersion++;

    // Change the website appearance
    if (currentVersion === 2) {
      document.body.classList.add("version-2");
    } else if (currentVersion === 3) {
      document.body.classList.remove("version-2");
      document.body.classList.add("version-3");
    } else if (currentVersion === 4) {
  // Switch from Version 3 to Version 4
  document.body.classList.remove("version-3");
  document.body.classList.add("version-4");

  // Start background music in Version 4
  backgroundMusic.play().then(function() {
    musicEnabled = true;
    select("#v4-music-toggle").html("ON");
  }).catch(function(error) {
    musicEnabled = false;
    select("#v4-music-toggle").html("OFF");
    console.error("Music playback error:", error);
  });
}

    // Load the next puzzle image
    updatePuzzle();

    // Update the version label, reference image, and instructions
    updateVersionContent();

    console.log("Puzzle updated successfully");

  } catch (error) {
    // Show the error in the browser console
    console.error("Update failed:", error);

  } finally {
    // Close the installation window even if an error occurs
    select("#updating-screen").hide();
  }

  // Open What's New automatically in Version 3
 if (currentVersion === 3 || currentVersion === 4) {
    setTimeout(function() {
      openWhatsNew();
    }, 2000);
  }

}, updateTime);
}









/* Load the next puzzle picture after winning */
function nextV4Puzzle() {

  // Move to the next picture
  v4PictureNumber++;

  // Return to picture 1 after picture 7
  if (v4PictureNumber > 7) {
    v4PictureNumber = 1;
  }

  // Load the next image
  source = pictures[v4PictureNumber - 1];

  // Resize the image for Version 4
  source.resize(350, 350);

  // Clear the previous puzzle
  tiles = [];
  board = [];

  // Create the new puzzle
  createPuzzle();
  tiles.pop();
  board.pop();
  board.push(-1);
  simpleShuffle(board);

  // Reset the move counter
  validMoves = 0;
  select("#move-count").html(0);

  // Update the reference picture
  select("#reference-box img").attribute(
    "src",
    "picture" + v4PictureNumber + ".png"
  );

  // Allow the next win to be detected
  winHandled = false;
}
