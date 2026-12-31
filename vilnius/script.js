
// =====================================================
// VILNIUS — FOR SIMIN
// LIVING ASCII CITY & BLUE FIREWORKS
// =====================================================


// =====================================================
// CANVAS SETUP
// =====================================================

const landscapeCanvas =
    document.getElementById("landscape");

const illuminationCanvas =
    document.getElementById("illumination");

const fireworksCanvas =
    document.getElementById("fireworks");

const landscapeCtx =
    landscapeCanvas.getContext("2d");

const illuminationCtx =
    illuminationCanvas.getContext("2d");

const ctx =
    fireworksCanvas.getContext("2d");

const scene =
    document.getElementById("scene");

const loading =
    document.getElementById("loading");

const TAU = Math.PI * 2;

let W = 1600;
let H = 1065;


// =====================================================
// PERSONALISATION
// =====================================================

const CONFIG = {

    image: "vilnius.jpg",

    brightness: 1.35,

    saturation: 1.18,

    cellWidth: 5,

    cellHeight: 8,

    gravity: 48,

    trailLength: 24,

    palettes: [

        [
            "#10254b",
            "#19468c",
            "#245db5",
            "#367de0",
            "#83b9ef"
        ],

        [
            "#102b70",
            "#164bb5",
            "#2878ff",
            "#69aaff",
            "#b5d5ff"
        ],

        [
            "#19468c",
            "#3979c9",
            "#83b9ef",
            "#b5d5ff",
            "#d5e6ff"
        ]

    ]

};


// =====================================================
// UTILITIES
// =====================================================

function random(min, max) {

    return min + Math.random() * (max - min);

}

function clamp(value, min, max) {

    return Math.max(min, Math.min(max, value));

}

function choose(array) {

    return array[
        Math.floor(Math.random() * array.length)
    ];

}

function hexToRGB(hex) {

    const value = parseInt(hex.slice(1), 16);

    return {

        r: (value >> 16) & 255,

        g: (value >> 8) & 255,

        b: value & 255

    };

}

function rgba(colour, alpha) {

    return `rgba(${Math.round(colour.r)},${Math.round(colour.g)},${Math.round(colour.b)},${clamp(alpha, 0, 1)})`;

}


// =====================================================
// PHOTOGRAPH & ASCII ARTWORK
// =====================================================

const photograph = new Image();

const asciiCanvas =
    document.createElement("canvas");

const asciiCtx =
    asciiCanvas.getContext("2d");

let artworkReady = false;

let shimmeringCells = [];


// =====================================================
// HIGH DETAIL ASCII CONVERSION
// =====================================================

function createASCIIArtwork() {

    const cellW = CONFIG.cellWidth;

    const cellH = CONFIG.cellHeight;

    const cols = Math.ceil(W / cellW);

    const rows = Math.ceil(H / cellH);

    const sampleCanvas =
        document.createElement("canvas");

    sampleCanvas.width = cols;

    sampleCanvas.height = rows;

    const sampleCtx =
        sampleCanvas.getContext("2d", {

            willReadFrequently: true

        });

    sampleCtx.drawImage(

        photograph,

        0, 0,

        cols, rows

    );

    const pixels = sampleCtx.getImageData(

        0, 0,

        cols, rows

    ).data;

    const characters =
        " .,:;irsXA253hMHGS#9B&@";

    asciiCtx.fillStyle = "#000000";

    asciiCtx.fillRect(0, 0, W, H);

    asciiCtx.font = `${cellH}px monospace`;

    asciiCtx.textBaseline = "top";

    shimmeringCells = [];


    function brighten(value) {

        return clamp(

            Math.pow(

                clamp(value, 0, 255) / 255,

                0.82

            ) *

            255 *

            CONFIG.brightness,

            0, 255

        );

    }


    for (let y = 0; y < rows; y++) {

        for (let x = 0; x < cols; x++) {

            const index = (y * cols + x) * 4;

            let r = pixels[index];

            let g = pixels[index + 1];

            let b = pixels[index + 2];

            const ny = y / rows;

            const luminance = (

                r * 0.299 +

                g * 0.587 +

                b * 0.114

            ) / 255;

            const detail =
                Math.pow(luminance, 0.76);

            const charIndex = Math.floor(

                detail *

                (characters.length - 1)

            );

            const character =
                characters[charIndex];

            const px = x * cellW;

            const py = y * cellH;


            // Preserve the golden autumn colours.

            const average = (r + g + b) / 3;

            r = average +
                (r - average) * CONFIG.saturation;

            g = average +
                (g - average) * CONFIG.saturation;

            b = average +
                (b - average) * CONFIG.saturation;


            // Keep buildings and trees visible.

            r = brighten(r);

            g = brighten(g);

            b = brighten(b);


            // Slight midnight blue shadows.

            if (luminance < 0.30) {

                r *= 0.88;

                g *= 0.94;

                b *= 1.15;

            }


            // Cooler atmosphere at the top.

            const eveningTint =

                Math.max(0, 1 - ny * 3) * 0.42;

            r *= 1 - eveningTint * 0.65;

            g *= 1 - eveningTint * 0.35;

            b *= 1 + eveningTint * 0.15;


            const colour = {

                r: clamp(r, 0, 255),

                g: clamp(g, 0, 255),

                b: clamp(b, 0, 255)

            };


            // Subtle background for better visibility.

            asciiCtx.fillStyle =
                rgba(colour, 0.22);

            asciiCtx.fillRect(

                px, py,

                cellW, cellH

            );


            // Draw the actual ASCII character.

            asciiCtx.fillStyle =
                rgba(colour, 1);

            asciiCtx.fillText(

                character,

                px, py

            );


            // Selected illuminated city details.

            if (

                ny > 0.25 &&

                luminance > 0.48 &&

                Math.random() < 0.035

            ) {

                shimmeringCells.push({

                    x: px,

                    y: py,

                    char: character,

                    phase: random(0, TAU),

                    speed: random(0.3, 1.2)

                });

            }

        }

    }

}


// =====================================================
// LIVING CITY
// =====================================================

function drawLandscape(time) {

    landscapeCtx.drawImage(

        asciiCanvas,

        0, 0

    );

    landscapeCtx.font =
        `${CONFIG.cellHeight}px monospace`;

    landscapeCtx.textBaseline = "top";


    for (const cell of shimmeringCells) {

        const wave = Math.sin(

            time * cell.speed +

            cell.phase

        );

        if (wave > 0.45) {

            landscapeCtx.fillStyle =

                `rgba(181,213,255,${wave * 0.16})`;

            landscapeCtx.fillText(

                cell.char,

                cell.x,

                cell.y

            );

        }

    }

}


// =====================================================
// FIREWORK VARIABLES
// =====================================================

let rockets = [];

let particles = [];

let flashes = [];

let dust = [];

let elapsed = 0;

let lastTime = 0;

let nextLaunch = 0.2;


// =====================================================
// RISING FIREWORK ROCKET
// =====================================================

class Rocket {

    constructor(targetX, targetY) {

        this.startX =

            targetX + random(-100, 100);

        this.startY = H * 0.72;

        this.targetX = targetX;

        this.targetY = targetY;

        this.x = this.startX;

        this.y = this.startY;

        this.progress = 0;

        this.duration = random(0.8, 1.4);

        this.palette = choose(CONFIG.palettes);

        this.trail = [];

        this.dead = false;

    }


    update(dt) {

        this.trail.push({

            x: this.x,

            y: this.y

        });

        if (this.trail.length > 20) {

            this.trail.shift();

        }

        this.progress += dt / this.duration;

        const p = Math.min(this.progress, 1);

        const ease = 1 - Math.pow(1 - p, 1.5);

        this.x =

            this.startX +

            (this.targetX - this.startX) * ease;

        this.y =

            this.startY +

            (this.targetY - this.startY) * ease;


        // Tiny sparks during the launch.

        if (Math.random() < 0.65) {

            particles.push(

                new Spark(

                    this.x,

                    this.y,

                    random(-15, 15),

                    random(10, 35),

                    "#83b9ef",

                    random(0.3, 0.7),

                    0.8

                )

            );

        }


        // Explode at the highest point.

        if (this.progress >= 1) {

            explode(

                this.targetX,

                this.targetY,

                this.palette

            );

            this.dead = true;

        }

    }


    draw() {

        if (this.trail.length > 1) {

            const first = this.trail[0];

            const gradient =
                ctx.createLinearGradient(

                    first.x,

                    first.y,

                    this.x,

                    this.y

                );

            gradient.addColorStop(

                0,

                "rgba(54,125,224,0)"

            );

            gradient.addColorStop(

                1,

                "rgba(181,213,255,0.95)"

            );

            ctx.strokeStyle = gradient;

            ctx.lineWidth = 1.8;

            ctx.beginPath();

            ctx.moveTo(first.x, first.y);

            for (const point of this.trail) {

                ctx.lineTo(point.x, point.y);

            }

            ctx.lineTo(this.x, this.y);

            ctx.stroke();

        }


        ctx.shadowColor = "#83b9ef";

        ctx.shadowBlur = 15;

        ctx.fillStyle = "#eef5ff";

        ctx.beginPath();

        ctx.arc(

            this.x,

            this.y,

            2.2,

            0, TAU

        );

        ctx.fill();

        ctx.shadowBlur = 0;

    }

}


// =====================================================
// FLOWING FIREWORK PARTICLES
// =====================================================

class Spark {

    constructor(

        x,

        y,

        vx,

        vy,

        colour,

        life,

        size

    ) {

        this.x = x;

        this.y = y;

        this.vx = vx;

        this.vy = vy;

        this.colour = hexToRGB(colour);

        this.life = life;

        this.maxLife = life;

        this.size = size;

        this.trail = [];

        this.drag = random(0.978, 0.992);

        this.phase = random(0, TAU);

        this.twinkle = Math.random() < 0.45;

    }


    update(dt) {

        this.trail.push({

            x: this.x,

            y: this.y

        });

        if (

            this.trail.length >

            CONFIG.trailLength

        ) {

            this.trail.shift();

        }


        const drag = Math.pow(

            this.drag,

            dt * 60

        );

        this.vx *= drag;

        this.vy *= drag;


        // Gravity creates flowing downward trails.

        this.vy += CONFIG.gravity * dt;

        this.x += this.vx * dt;

        this.y += this.vy * dt;

        this.life -= dt;

    }


    draw(time) {

        const remaining = clamp(

            this.life / this.maxLife,

            0, 1

        );

        let alpha = Math.pow(remaining, 0.8);


        // Gentle sparkling effect.

        if (this.twinkle) {

            alpha *=

                0.55 +

                Math.sin(

                    time * 12 + this.phase

                ) ** 2 * 0.45;

        }


        // Long luminous particle trails.

        if (this.trail.length > 1) {

            const first = this.trail[0];

            const gradient =
                ctx.createLinearGradient(

                    first.x,

                    first.y,

                    this.x,

                    this.y

                );

            gradient.addColorStop(

                0,

                rgba(this.colour, 0)

            );

            gradient.addColorStop(

                0.45,

                rgba(this.colour, alpha * 0.25)

            );

            gradient.addColorStop(

                1,

                rgba(this.colour, alpha)

            );

            ctx.strokeStyle = gradient;

            ctx.lineWidth = this.size;

            ctx.lineCap = "round";

            ctx.beginPath();

            ctx.moveTo(first.x, first.y);

            for (const point of this.trail) {

                ctx.lineTo(point.x, point.y);

            }

            ctx.lineTo(this.x, this.y);

            ctx.stroke();

        }


        // Glowing particle head.

        ctx.fillStyle =

            rgba(this.colour, alpha);

        ctx.beginPath();

        ctx.arc(

            this.x,

            this.y,

            this.size * 0.8,

            0, TAU

        );

        ctx.fill();


        // Tiny silver-blue highlights.

        if (this.twinkle && alpha > 0.65) {

            ctx.fillStyle =

                `rgba(213,230,255,${alpha * 0.8})`;

            ctx.beginPath();

            ctx.arc(

                this.x,

                this.y,

                0.65,

                0, TAU

            );

            ctx.fill();

        }

    }

}


// =====================================================
// MULTILAYER FIREWORK EXPLOSIONS
// =====================================================

function explode(x, y, palette) {

    const scale = random(0.8, 1.15);


    // LAYER 1
    // Large outer chrysanthemum explosion.

    for (let i = 0; i < 145; i++) {

        const angle =

            i / 145 * TAU +

            random(-0.025, 0.025);

        const speed =

            random(150, 235) * scale;

        particles.push(

            new Spark(

                x,

                y,

                Math.cos(angle) * speed,

                Math.sin(angle) * speed,

                choose(palette.slice(1)),

                random(2.5, 4.2),

                random(0.8, 1.6)

            )

        );

    }


    // LAYER 2
    // Sapphire blue middle ring.

    for (let i = 0; i < 95; i++) {

        const angle =

            i / 95 * TAU +

            random(-0.04, 0.04);

        const speed =

            random(85, 145) * scale;

        particles.push(

            new Spark(

                x,

                y,

                Math.cos(angle) * speed,

                Math.sin(angle) * speed,

                choose(palette),

                random(2.0, 3.5),

                random(0.9, 1.8)

            )

        );

    }


    // LAYER 3
    // Bright silver-blue inner explosion.

    for (let i = 0; i < 65; i++) {

        const angle = random(0, TAU);

        const speed =

            random(25, 85) * scale;

        particles.push(

            new Spark(

                x,

                y,

                Math.cos(angle) * speed,

                Math.sin(angle) * speed,

                choose([

                    "#83b9ef",

                    "#b5d5ff",

                    "#d5e6ff",

                    "#eef5ff"

                ]),

                random(1.5, 2.8),

                random(0.7, 1.4)

            )

        );

    }


    // LAYER 4
    // Long falling willow sparks.

    for (let i = 0; i < 45; i++) {

        const angle = random(0, TAU);

        const speed =

            random(90, 170) * scale;

        particles.push(

            new Spark(

                x,

                y,

                Math.cos(angle) * speed,

                Math.sin(angle) * speed,

                choose([

                    "#19468c",

                    "#367de0",

                    "#69aaff",

                    "#83b9ef"

                ]),

                random(3.5, 5.0),

                random(0.6, 1.2)

            )

        );

    }


    // Soft illumination over the city.

    flashes.push({

        x: x,

        y: y,

        colour: hexToRGB(

            choose(palette.slice(2))

        ),

        radius: random(180, 280),

        life: 1.4,

        maxLife: 1.4

    });


    // Performance protection.

    if (particles.length > 2600) {

        particles.splice(

            0,

            particles.length - 2600

        );

    }

}


// =====================================================
// BLUE FIREFLY DUST
// =====================================================

class Stardust {

    constructor() {

        this.reset();

    }


    reset() {

        this.x = random(0, W);

        this.y = random(0, H * 0.65);

        this.vx = random(-5, 5);

        this.vy = random(-7, -2);

        this.size = random(0.4, 1.2);

        this.phase = random(0, TAU);

        this.life = random(3, 8);

        this.maxLife = this.life;

    }


    update(dt, time) {

        this.x += (

            this.vx +

            Math.sin(time + this.phase) * 3

        ) * dt;

        this.y += this.vy * dt;

        this.life -= dt;

        if (

            this.life <= 0 ||

            this.y < 0 ||

            this.x < 0 ||

            this.x > W

        ) {

            this.reset();

        }

    }


    draw(time) {

        const fade = Math.sin(

            Math.PI * this.life / this.maxLife

        );

        const alpha = fade * (

            0.2 +

            Math.sin(

                time * 1.5 + this.phase

            ) ** 2 * 0.5

        );

        ctx.fillStyle =

            `rgba(131,185,239,${alpha})`;

        ctx.beginPath();

        ctx.arc(

            this.x,

            this.y,

            this.size,

            0, TAU

        );

        ctx.fill();

    }

}


// =====================================================
// FIREWORK ILLUMINATION
// =====================================================

function drawIllumination(dt) {

    illuminationCtx.clearRect(

        0, 0, W, H

    );

    illuminationCtx.globalCompositeOperation =
        "screen";


    for (const flash of flashes) {

        flash.life -= dt;

        if (flash.life <= 0) continue;

        const alpha =

            flash.life / flash.maxLife;

        const glow =
            illuminationCtx.createRadialGradient(

                flash.x,

                flash.y,

                0,

                flash.x,

                flash.y,

                flash.radius

            );

        glow.addColorStop(

            0,

            rgba(flash.colour, alpha * 0.22)

        );

        glow.addColorStop(

            0.4,

            rgba(flash.colour, alpha * 0.09)

        );

        glow.addColorStop(

            1,

            rgba(flash.colour, 0)

        );

        illuminationCtx.fillStyle = glow;

        illuminationCtx.fillRect(

            flash.x - flash.radius,

            flash.y - flash.radius,

            flash.radius * 2,

            flash.radius * 2

        );

    }


    flashes = flashes.filter(

        flash => flash.life > 0

    );

    illuminationCtx.globalCompositeOperation =
        "source-over";

}


// =====================================================
// AUTOMATIC FIREWORK LAUNCHES
// =====================================================

function launchFirework() {

    const x = W * random(0.15, 0.85);

    const y = H * random(0.13, 0.32);

    rockets.push(

        new Rocket(x, y)

    );

}


// =====================================================
// MAIN ANIMATION LOOP
// =====================================================

function animate(timestamp) {

    if (!artworkReady) return;

    if (!lastTime) {

        lastTime = timestamp;

    }

    const dt = Math.min(

        (timestamp - lastTime) / 1000,

        0.05

    );

    lastTime = timestamp;

    elapsed += dt;


    // Draw the living ASCII city.

    drawLandscape(elapsed);


    // Illuminate rooftops with blue light.

    drawIllumination(dt);


    // Clear only the fireworks canvas.
    // The photograph stays bright.

    ctx.clearRect(0, 0, W, H);

    ctx.globalCompositeOperation = "lighter";


    // Automatic fireworks.

    if (elapsed >= nextLaunch) {

        launchFirework();

        if (Math.random() < 0.25) {

            launchFirework();

        }

        nextLaunch =

            elapsed + random(1.3, 2.5);

    }


    // Floating blue dust.

    for (const particle of dust) {

        particle.update(dt, elapsed);

        particle.draw(elapsed);

    }


    // Rising rockets.

    for (const rocket of rockets) {

        rocket.update(dt);

        if (!rocket.dead) {

            rocket.draw();

        }

    }

    rockets = rockets.filter(

        rocket => !rocket.dead

    );


    // Flowing firework explosions.

    for (const particle of particles) {

        particle.update(dt);

        if (particle.life > 0) {

            particle.draw(elapsed);

        }

    }

    particles = particles.filter(

        particle => particle.life > 0

    );

    ctx.globalCompositeOperation =
        "source-over";

    requestAnimationFrame(animate);

}


// =====================================================
// RESPONSIVE IMAGE SIZING
// NO STRETCHING OR SQUEEZING
// =====================================================

function fitArtwork() {

    const ratio =

        photograph.naturalWidth /

        photograph.naturalHeight;

    const availableHeight = Math.max(

        160,

        window.innerHeight - 36

    );

    const displayWidth = Math.min(

        window.innerWidth * 0.96,

        1400,

        availableHeight * ratio

    );

    scene.style.width =

        `${displayWidth}px`;

    scene.style.aspectRatio =

        `${photograph.naturalWidth} / ${photograph.naturalHeight}`;

}


// =====================================================
// CLICK OR TAP TO CREATE FIREWORKS
// =====================================================

scene.addEventListener("click", function (event) {

    if (!artworkReady) return;

    const rect =
        scene.getBoundingClientRect();

    const x =

        (event.clientX - rect.left) /

        rect.width * W;

    const y =

        (event.clientY - rect.top) /

        rect.height * H;

    explode(

        x,

        y,

        choose(CONFIG.palettes)

    );

});


// =====================================================
// INITIALISE ARTWORK
// =====================================================

photograph.onload = function () {

    try {

        const scale =

            1600 /

            Math.max(

                photograph.naturalWidth,

                photograph.naturalHeight

            );

        W = Math.round(

            photograph.naturalWidth * scale

        );

        H = Math.round(

            photograph.naturalHeight * scale

        );


        // Resize all canvases.

        for (const canvas of [

            landscapeCanvas,

            illuminationCanvas,

            fireworksCanvas,

            asciiCanvas

        ]) {

            canvas.width = W;

            canvas.height = H;

        }


        // Preserve exact photograph proportions.

        fitArtwork();

        window.addEventListener(

            "resize",

            fitArtwork

        );


        // Convert the photograph to ASCII.

        createASCIIArtwork();


        // Add atmospheric particles.

        for (let i = 0; i < 75; i++) {

            dust.push(new Stardust());

        }


        // Display the photograph immediately.

        landscapeCtx.drawImage(

            asciiCanvas,

            0, 0

        );

        loading.style.display = "none";

        artworkReady = true;


        // Initial blue fireworks.

        explode(

            W * 0.28,

            H * 0.20,

            CONFIG.palettes[1]

        );

        rockets.push(

            new Rocket(

                W * 0.73,

                H * 0.24

            )

        );


        // Start the animation.

        requestAnimationFrame(animate);

    } catch (error) {

        loading.style.display = "block";

        loading.textContent =

            "Artwork error: " + error.message;

        console.error(error);

    }

};


// =====================================================
// IMAGE ERROR HANDLING
// =====================================================

photograph.onerror = function () {

    loading.textContent =

        "Please place vilnius.jpg in your project folder.";

};


// =====================================================
// LOAD PHOTOGRAPH
// =====================================================

photograph.src = CONFIG.image;
