// Global variable for microphone
let mic;
let raceHorse;

let prompts = [
    "Shake your phone to keep moving!",
    "Tap the screen to speed up!",
    "Cheer to keep the horse going!"
];
let currentPrompt = 0;
let showPrompt = false;
let waitingForAction = false;
let promptDelay = 4000;
let showEndScreen = false;
let restartButton;
let tapCount = 0;
const requiredTapCount = 5;


function preload(){
 raceHorse = loadImage("Horse-racing-837295513.gif");
}

function setup() 
{
 // showDebug();
  createCanvas(windowWidth, windowHeight);
  lockGestures();
  mic = new p5.AudioIn();
  enableGyroTap('Tap to start');

  startPromptSequence();
  

}


function draw() 
{
  background(220);
  
  if (showEndScreen) {
    // Responsive text sizing
    const titleSize = Math.max(20, Math.min(48, width * 0.06));
    textSize(titleSize);
    fill(0);
    textAlign(CENTER, CENTER);
    text("CONGRATULATIONS, YOU WON!", width / 2, height / 2 - titleSize);
    if (!restartButton) {
        restartButton = createButton("Restart");
        // center the button
        restartButton.position((width - 100) / 2, height / 2 - titleSize / 2);
        restartButton.size(100, 40);
        restartButton.style('font-size', Math.max(12, Math.floor(width * 0.04)) + 'px');
        restartButton.mousePressed(restartSequence);
    }
    return;
  }
    else {
        if (restartButton) {
            restartButton.remove();
            restartButton = null;
        }
    }


  

//image(raceHorse, 200, 200);

// Draw the raceHorse GIF centered and scaled to fit the phone screen while preserving aspect ratio.
if (raceHorse && !showPrompt) {
    const maxPortion = 0.9; // use up to 90% of canvas
    const canvasW = width;
    const canvasH = height;
    const imgW = raceHorse.width || 200;
    const imgH = raceHorse.height || 200;
    const scaleW = (canvasW * maxPortion) / imgW;
    const scaleH = (canvasH * maxPortion) / imgH;
    const scaleFactor = Math.min(scaleW, scaleH, 1);
    const drawW = imgW * scaleFactor;
    const drawH = imgH * scaleFactor;
    const drawX = (canvasW - drawW) / 2;
    const drawY = (canvasH - drawH) / 2;
    image(raceHorse, drawX, drawY, drawW, drawH);
}


  if(showPrompt){
        // Responsive prompt text
        const promptSize = Math.max(16, Math.min(36, width * 0.06));
        textSize(promptSize);
        fill(0);
        textAlign(CENTER, CENTER);
        // draw prompt slightly above center so it doesn't overlap the GIF
    let promptText = prompts[currentPrompt];
    if (currentPrompt === 1) {
        const remaining = Math.max(0, requiredTapCount - tapCount);
        promptText += `\nTap ${remaining} more time${remaining === 1 ? '' : 's'}`;
        textLeading(promptSize * 1.2);
    }
    text(promptText, width / 2, height * 0.15);
}
  //else{
     // image(raceHorse, 200, 2000);
 // }
  if (window.sensorsEnabled) 
  {
   //ill(255, 0, 0);
  //circle(width/2 + rotationY * 5, height/2 + rotationX * 5, 50);
  }
  
 //  if (window.micEnabled) 
  {
    //micLevel = mic.getLevel();
   //et size = map(micLevel, 0, 1, 10, 200);
    
    //ll(0, 255, 0);
  //circle(width/2, height/2, size);
  }
}
function startPromptSequence(){
    showPrompt = false;
    waitingForAction = false;
  //actionDetected = false;
    setTimeout(() => {
        showPrompt = true;
        waitingForAction = true;
        listenForAction();
    }, promptDelay);
}

function listenForAction(){
    
    if (currentPrompt === 0){
        window.addEventListener('devicemotion', detectShake, {once: true});
    } else if (currentPrompt === 1) {
        // For the tap prompt, require multiple taps. Use a persistent listener while waiting.
        tapCount = 0;
        window.addEventListener('touchend', onTapForPrompt);
        // Also listen for mouse clicks for desktop testing
        window.addEventListener('click', onTapForPrompt);
    } else if (currentPrompt === 2) {
        mic.start();
        requestAnimationFrame(checkMicLevel);
    }
}

function detectShake(e) {
    if (!waitingForAction) return;
    let acc = e.accelerationIncludingGravity;
    let magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
    if (magnitude > 20) {
        actionSuccess();
    } else {
        window.addEventListener('devicemotion', detectShake, {once : true});
    }
} 

function detectTap() {
    if (!waitingForAction) return;
    actionSuccess();
}

function onTapForPrompt(e) {
    if (!waitingForAction || currentPrompt !== 1) return;
    tapCount++;
    // show a quick console log for debugging
    console.log(`Tap ${tapCount}/${requiredTapCount}`);
    if (tapCount >= requiredTapCount) {
        // cleanup listeners
        window.removeEventListener('touchend', onTapForPrompt);
        window.removeEventListener('click', onTapForPrompt);
        actionSuccess();
    }
}

function checkMicLevel(){
    if (!waitingForAction) return;
    let micLevel = mic.getLevel();
    if (micLevel > 0.07) {
        actionSuccess();
    } else {
        requestAnimationFrame(checkMicLevel);
    }
}

function actionSuccess() {
    showPrompt = false;
    waitingForAction = false;
    setTimeout(() => {
       if (currentPrompt === prompts.length -1) {
        showEndScreen = true;
       } else{
       
        currentPrompt = currentPrompt + 1;
        startPromptSequence();
       }
    }, 2000)
}


function restartSequence() {
    showEndScreen = false;
    currentPrompt = 0;
    startPromptSequence();
}

function touchStarted() 
{
  return false;
}

function touchEnded() 
{
  return false;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    // reposition restart button if it's visible
    if (restartButton) {
        const titleSize = Math.max(20, Math.min(48, width * 0.06));
        restartButton.position((width - 100) / 2, height / 2 - titleSize / 2);
        restartButton.style('font-size', Math.max(12, Math.floor(width * 0.04)) + 'px');
    }
}