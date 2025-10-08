// Global variable for microphone
let mic;
let raceHorse;

let prompts = [
    "Shake your phone to keep moving!",
    "Tap the screen to speed up!",
    "Tilt your phone to jump the hurdle!"
];
let currentPrompt = 0;
let showPrompt = false;
let waitingForAction = false;
let promptDelay = 4000;
let showEndScreen = false;
let tapCount = 0;
const requiredTapCount = 5;
let rotationBaseline = null;
const ROTATION_THRESHOLD = 45;


function preload(){
 raceHorse = loadImage("Horse-racing-837295513.gif");
}

function setup() 
{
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
    const titleSize = Math.max(20, Math.min(48, width * 0.06));
    textSize(titleSize);
    fill(0);
    textAlign(CENTER, CENTER);
    text("CONGRATULATIONS, YOU WON!", width / 2, height / 2 - titleSize);
        return;
    }


    const maxPortion = 0.9;
if (raceHorse && !showPrompt) {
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


  if (showPrompt){
      const promptSize = Math.max(16, Math.min(36, width * 0.06));
      textSize(promptSize);
      fill(0);
      textAlign(CENTER, CENTER);
      text(prompts[currentPrompt], width / 2, height * 0.15);
  }
  //else{
     // image(raceHorse, 200, 2000);
 // }
    if (window.sensorsEnabled) {
    }
    {
    }
}
function startPromptSequence(){
    showPrompt = false;
    waitingForAction = false;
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
        tapCount = 0;
        window.addEventListener('touchend', onTapForPrompt);
        window.addEventListener('click', onTapForPrompt);
    } else if (currentPrompt === 2) {
        rotationBaseline = null;
        window.addEventListener('deviceorientation', onRotateForPrompt);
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
    if (tapCount >= requiredTapCount) {
        window.removeEventListener('touchend', onTapForPrompt);
        window.removeEventListener('click', onTapForPrompt);
        actionSuccess();
    }
}

// multi-tap handler removed

function checkMicLevel(){
    if (!waitingForAction) return;
}

function onRotateForPrompt(e) {
    if (!waitingForAction || currentPrompt !== 2) return;
    const alpha = e.alpha || 0;
    const beta = e.beta || 0;
    const gamma = e.gamma || 0;

    if (!rotationBaseline) {
        rotationBaseline = { alpha, beta, gamma };
        return;
    }

    const dAlpha = Math.abs(alpha - rotationBaseline.alpha);
    const dBeta = Math.abs(beta - rotationBaseline.beta);
    const dGamma = Math.abs(gamma - rotationBaseline.gamma);

    if (dAlpha > ROTATION_THRESHOLD || dBeta > ROTATION_THRESHOLD || dGamma > ROTATION_THRESHOLD) {
        window.removeEventListener('deviceorientation', onRotateForPrompt);
        actionSuccess();
    }
}

function actionSuccess() {
    window.removeEventListener('touchend', onTapForPrompt);
    window.removeEventListener('click', onTapForPrompt);
    window.removeEventListener('deviceorientation', onRotateForPrompt);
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
}