let pizza;
let gravity = 0.2;
let throwActive = false;
let score = 0;
let feedback = "";
let feedbackTimer = 0;
let throwerX = 80;
let screenShake = 0;
let particles = [];

// Luigi's State
let luigi = {
    x: 480,
    y: 180,
    state: "SINGING",
    velX: 0,
    velY: 0,
    angle: 0,
    timer: 0,
    patrolDir: 1,
    isJumping: false
};

const lyrics = ["O SOLE MIO! 🎶", "TRALALALA! 🤌", "HEY! 🍕", "LALALA!"];

function setup() {
    createCanvas(640, 400);
    noSmooth();
    resetPizza();
}

function draw() {
    background(0, 85, 255); 

    if (screenShake > 0) {
        push();
        translate(random(-screenShake, screenShake), random(-screenShake, screenShake));
        screenShake *= 0.9;
    }

    drawBackground();
    drawFence();
    
    // UI
    fill(255);
    textSize(16);
    textAlign(LEFT);
    text(`SCORE:${score.toString().padStart(5, '0')}`, 20, 40);
    
    drawItalian(throwerX, 320, "MARIO", [255, 0, 0]);
    updateParticles();
    updateLuigi();
    drawLuigi();
    
    if (throwActive) {
        pizza.x += pizza.vx;
        pizza.y += pizza.vy;
        pizza.vy += gravity;
        pizza.angle += 0.3;

        drawPizza(pizza.x, pizza.y, pizza.angle);

        if (luigi.state === "SINGING") {
            let d = dist(pizza.x, pizza.y, luigi.x, luigi.y);
            if (d < 35) {
                let impactSpeed = dist(0, 0, pizza.vx, pizza.vy);
                score += floor(impactSpeed * 50);
                
                luigi.state = "FALLING";
                luigi.velX = pizza.vx * 1.5;
                luigi.velY = pizza.vy * 0.8 - 5;
                
                screenShake = impactSpeed * 2;
                spawnBlood(pizza.x, pizza.y, floor(impactSpeed * 3));
                
                triggerFeedback("VAFFANCULO BASTARDO!");
                resetPizza();
            }
        }

        if (pizza.y > 350 || pizza.x > width + 50 || pizza.x < -50) {
            resetPizza();
        }
    }

    if (feedbackTimer > 0) {
        fill(255, 0, 0);
        textAlign(CENTER);
        textSize(24);
        text(feedback, width/2, height/2 - 100);
        feedbackTimer--;
    }

    if (screenShake > 0) pop();
}

function drawBackground() {
    noStroke();
    fill(0, 85, 255); rect(0, 0, width, 100);
    fill(0, 170, 255); rect(0, 100, width, 100);
    fill(255, 85, 0); rect(0, 200, width, 50); 
    fill(0, 0, 170); rect(0, 250, width, 50);
    fill(255, 255, 85); rect(0, 300, width, 100);
}

function drawFence() {
    fill(100, 50, 0);
    for (let x = 0; x < width; x += 40) {
        rect(x, 220, 30, 80);
        rect(x, 230, 40, 10);
    }
}

function updateLuigi() {
    if (luigi.state === "SINGING") {
        luigi.x += luigi.patrolDir * 2;
        if (luigi.x > 580 || luigi.x < 300) {
            luigi.patrolDir *= -1;
        }

        if (!luigi.isJumping && random(100) < 1) {
            luigi.isJumping = true;
            luigi.velY = -8;
        }
        
        if (luigi.isJumping) {
            luigi.y += luigi.velY;
            luigi.velY += gravity;
            if (luigi.y >= 180) {
                luigi.y = 180;
                luigi.isJumping = false;
            }
        } else {
            luigi.y = 180 + sin(frameCount * 0.1) * 3;
        }

    } else if (luigi.state === "FALLING") {
        luigi.x += luigi.velX;
        luigi.y += luigi.velY;
        luigi.velY += gravity * 1.5;
        luigi.angle += 0.4;
        
        if (luigi.y > height + 100 || luigi.x > width + 100 || luigi.x < -100) {
            luigi.state = "GONE";
            luigi.timer = 90;
        }
    } else if (luigi.state === "GONE") {
        luigi.timer--;
        if (luigi.timer <= 0) {
            luigi.state = "SINGING";
            luigi.y = 180;
            luigi.x = 480;
            luigi.angle = 0;
            luigi.velX = 0;
            luigi.velY = 0;
            luigi.isJumping = false;
        }
    }
}

function drawLuigi() {
    if (luigi.state === "GONE") return;
    push();
    translate(luigi.x, luigi.y);
    rotate(luigi.angle);
    fill(0, 170, 0); rect(-12, 0, 24, 30); 
    fill(0, 0, 170); rect(-12, 30, 24, 15);
    
    // Head
    fill(255, 220, 180); rect(-10, -18, 20, 20); 
    
    // BIG NOSE (Directional)
    fill(255, 220, 180);
    stroke(0); strokeWeight(1);
    if (luigi.state === "SINGING") {
        if (luigi.patrolDir > 0) rect(6, -12, 10, 8); 
        else rect(-16, -12, 10, 8);
    } else {
        rect(6, -12, 12, 10); // Big impact nose
    }
    noStroke();

    fill(0); rect(-10, -5, 20, 5);
    fill(0, 170, 0); rect(-12, -26, 24, 10);
    if (luigi.state === "SINGING" && frameCount % 60 < 40) {
        fill(255); textSize(12); textAlign(CENTER);
        text(lyrics[floor(frameCount / 90) % lyrics.length], 0, -50);
    }
    pop();
}

function spawnBlood(x, y, count) {
    for (let i = 0; i < count; i++) {
        particles.push({x: x, y: y, vx: random(-8, 8), vy: random(-8, 2), life: 60});
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.3; p.life--;
        fill(200, 0, 0); noStroke(); rect(p.x, p.y, 4, 4);
        if (p.life <= 0) particles.splice(i, 1);
    }
}

function drawItalian(x, y, name, shirtColor) {
    push();
    translate(x, y);
    fill(shirtColor); rect(-12, 0, 24, 30); 
    fill(0, 0, 170); rect(-12, 30, 24, 15);
    
    // Head
    fill(255, 220, 180); rect(-10, -18, 20, 20); 
    
    // BIG NOSE
    stroke(0); strokeWeight(1);
    fill(255, 220, 180); rect(8, -12, 10, 8);
    noStroke();

    fill(0); rect(-10, -5, 20, 5);
    fill(255, 0, 0); rect(-12, -26, 24, 10);
    pop();
}

function drawPizza(x, y, angle) {
    push();
    translate(x, y); rotate(angle);
    stroke(85, 50, 0); strokeWeight(2);
    fill(255, 170, 85); ellipse(0, 0, 30, 30); 
    noStroke(); fill(255, 255, 0); ellipse(0, 0, 24, 24);
    fill(255, 0, 0); rect(-6, -6, 6, 6); rect(4, 4, 6, 6);
    pop();
}

function mousePressed() {
    if (!throwActive) {
        throwActive = true;
        pizza.x = throwerX + 20;
        pizza.y = 320;
        let dx = mouseX - throwerX;
        let dy = mouseY - 320;
        pizza.vx = constrain(dx / 12, 5, 30);
        pizza.vy = constrain(dy / 10, -20, -5);
    }
}

function triggerFeedback(msg) {
    feedback = msg;
    feedbackTimer = 90;
}

function resetPizza() {
    throwActive = false;
    pizza = { x: 0, y: 0, vx: 0, vy: 0, angle: 0 };
}
