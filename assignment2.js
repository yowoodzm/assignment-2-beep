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


function preload(){
 raceHorse = loadImage("Horse-racing-837295513.gif");
}

function setup() 
{
  showDebug();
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
    textSize (36);
    fill (0);
    textAlign( CENTER, CENTER);
    text( "CONGRATULATIONS, YOU WON!",width / 2, height / 2 - 40);
    if (!restartButton) {
        restartButton = createButton ("Restart");
        restartButton.position(width / 2 - 50, height / 2 - 20);
        restartButton.mousePressed(restartSequence);
    } return; }
    else {
        if (restartButton) {
            restartButton.remove();
            restartButton = null;
        }
    }


  

//image(raceHorse, 200, 200);

if (!showPrompt){
    image(raceHorse, 200,200);
}


  if(showPrompt){
    textSize(32);
    fill(0);
    textAlign(CENTER,CENTER);
    text(prompts[currentPrompt], width / 2, height / 2);
}
  //else{
     // image(raceHorse, 200, 2000);
 // }
  if (window.sensorsEnabled) 
  {
   //ill(255, 0, 0);
  //circle(width/2 + rotationY * 5, height/2 + rotationX * 5, 50);
  }
  
  if (window.micEnabled) 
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
        window.addEventListener('touchend', detectTap, {once : true});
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

function checkMicLevel(){
    if (!waitingForAction) return;
    let micLevel = mic.getLevel();
    if (micLevel > 0.2) {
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