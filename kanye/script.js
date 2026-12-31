
// =====================================================
// SIMIN — BLUE UNIVERSE
// KANYE WEST ASCII CONCERT ARTWORK
// =====================================================


// =====================================================
// CANVAS SETUP
// =====================================================

const landscapeCanvas =
    document.getElementById("landscape");

const lightingCanvas =
    document.getElementById("lighting");

const particleCanvas =
    document.getElementById("particles");

const landscapeCtx =
    landscapeCanvas.getContext("2d");

const lightCtx =
    lightingCanvas.getContext("2d");

const ctx =
    particleCanvas.getContext("2d");

const scene =
    document.getElementById("scene");

const loading =
    document.getElementById("loading");

const dedication =
    document.querySelector(".dedication");

const TAU = Math.PI * 2;

let W = 1104;
let H = 1962;


// =====================================================
// PERSONALISATION
// =====================================================

const CONFIG = {

    image: "kanye.jpg",

    brightness: 1.30,

    saturation: 1.12,

    cellWidth: 5,

    cellHeight: 8,

    blues: [

        "#10254b",
        "#19468c",
        "#245db5",
        "#367de0",
        "#5799ed",
        "#83b9ef",
        "#b5d5ff"

    ],

    whiteBlues: [

        "#83b9ef",
        "#b5d5ff",
        "#d5e6ff",
        "#eef5ff"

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
// PHOTOGRAPH AND ASCII CANVAS
// =====================================================

const photograph = new Image();

const asciiCanvas =
    document.createElement("canvas");

const asciiCtx =
    asciiCanvas.getContext("2d");

let artworkReady = false;

let earthCells = [];

let audienceCells = [];

let screenCells = [];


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

    earthCells = [];

    audienceCells = [];

    screenCells = [];


    function brighten(value) {

        return clamp(

            Math.pow(

                clamp(value, 0, 255) / 255,

                0.78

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

            const nx = x / cols;

            const ny = y / rows;

            const luminance = (

                r * 0.299 +

                g * 0.587 +

                b * 0.114

            ) / 255;

            const detail =
                Math.pow(luminance, 0.72);

            const charIndex = Math.floor(

                detail *

                (characters.length - 1)

            );

            const character =
                characters[charIndex];

            const px = x * cellW;

            const py = y * cellH;


            // Original Earth position.

            const earthX = (nx - 0.50) / 0.29;

            const earthY = (ny - 0.535) / 0.12;

            const onEarth =

                earthX * earthX +

                earthY * earthY < 1 &&

                ny < 0.55;


            // Suspended concert screen.

            const onScreen =

                nx > 0.23 &&

                nx < 0.77 &&

                ny > 0.225 &&

                ny < 0.36;


            // Audience area.

            const inAudience = ny > 0.55;


            // Preserve original colours.

            const average = (r + g + b) / 3;

            r = average +
                (r - average) * CONFIG.saturation;

            g = average +
                (g - average) * CONFIG.saturation;

            b = average +
                (b - average) * CONFIG.saturation;

            r = brighten(r);

            g = brighten(g);

            b = brighten(b);


            // Midnight blue shadows.

            if (luminance < 0.30) {

                r *= 0.80;

                g *= 0.92;

                b *= 1.18;

            }


            // Blue Earth atmosphere.

            if (onEarth) {

                r *= 0.92;

                g *= 1.06;

                b *= 1.22;

            }


            // Cool cinematic concert screen.

            if (onScreen) {

                r *= 0.97;

                g *= 1.02;

                b *= 1.08;

            }


            const colour = {

                r: clamp(r, 0, 255),

                g: clamp(g, 0, 255),

                b: clamp(b, 0, 255)

            };


            // Subtle background colour for clarity.

            asciiCtx.fillStyle =
                rgba(colour, 0.23);

            asciiCtx.fillRect(

                px, py,

                cellW, cellH

            );


            // Draw the ASCII character.

            asciiCtx.fillStyle =
                rgba(colour, 1);

            asciiCtx.fillText(

                character,

                px, py

            );


            // Save illuminated Earth characters.

            if (

                onEarth &&

                luminance > 0.25 &&

                Math.random() < 0.22

            ) {

                earthCells.push({

                    x: px,

                    y: py,

                    char: character,

                    phase: random(0, TAU),

                    speed: random(0.4, 1.4)

                });

            }


            // Identify actual phone lights.

            if (

                inAudience &&

                luminance > 0.42 &&

                Math.random() < 0.38

            ) {

                audienceCells.push({

                    x: px,

                    y: py,

                    char: character,

                    phase: random(0, TAU),

                    speed: random(0.7, 2.2)

                });

            }


            // Preserve the screen and add subtle shimmer.

            if (

                onScreen &&

                luminance > 0.40 &&

                Math.random() < 0.025

            ) {

                screenCells.push({

                    x: px,

                    y: py,

                    char: character,

                    phase: random(0, TAU)

                });

            }

        }

    }

}


// =====================================================
// LIVING ASCII ARTWORK
// =====================================================

function drawLandscape(time) {

    landscapeCtx.drawImage(

        asciiCanvas,

        0, 0

    );

    landscapeCtx.font =
        `${CONFIG.cellHeight}px monospace`;

    landscapeCtx.textBaseline = "top";


    // Shimmering Earth.

    for (const cell of earthCells) {

        const wave = Math.sin(

            time * cell.speed +

            cell.phase

        );

        if (wave > 0.1) {

            landscapeCtx.fillStyle =

                `rgba(131,185,239,${wave * 0.45})`;

            landscapeCtx.fillText(

                cell.char,

                cell.x,

                cell.y

            );

        }

    }


    // Audience phone lights.

    for (const cell of audienceCells) {

        const wave = Math.sin(

            time * cell.speed +

            cell.phase

        );

        if (wave > 0.3) {

            landscapeCtx.fillStyle =

                `rgba(213,230,255,${wave * 0.75})`;

            landscapeCtx.fillText(

                cell.char,

                cell.x,

                cell.y

            );

        }

    }


    // Very gentle screen shimmer.

    for (const cell of screenCells) {

        const wave = Math.sin(

            time * 0.7 +

            cell.phase

        );

        if (wave > 0.5) {

            landscapeCtx.fillStyle =

                `rgba(181,213,255,${wave * 0.12})`;

            landscapeCtx.fillText(

                cell.char,

                cell.x,

                cell.y

            );

        }

    }

}


// =====================================================
// MOVING CONCERT LIGHT BEAMS
// =====================================================

function drawBeam(

    originX,

    originY,

    targetX,

    targetY,

    width,

    alpha

) {

    const dx = targetX - originX;

    const dy = targetY - originY;

    const length = Math.hypot(dx, dy);

    if (length === 0) return;

    const perpendicularX = -dy / length;

    const perpendicularY = dx / length;

    const gradient =
        lightCtx.createLinearGradient(

            originX,

            originY,

            targetX,

            targetY

        );

    gradient.addColorStop(

        0,

        `rgba(181,213,255,${alpha * 0.65})`

    );

    gradient.addColorStop(

        0.4,

        `rgba(54,125,224,${alpha})`

    );

    gradient.addColorStop(

        1,

        "rgba(25,70,140,0)"

    );

    lightCtx.fillStyle = gradient;

    lightCtx.beginPath();

    lightCtx.moveTo(originX, originY);

    lightCtx.lineTo(

        targetX + perpendicularX * width,

        targetY + perpendicularY * width

    );

    lightCtx.lineTo(

        targetX - perpendicularX * width,

        targetY - perpendicularY * width

    );

    lightCtx.closePath();

    lightCtx.fill();

}


// =====================================================
// BLUE ATMOSPHERE
// =====================================================

function drawAtmosphere(time) {

    lightCtx.clearRect(0, 0, W, H);

    lightCtx.globalCompositeOperation = "screen";


    // Left concert spotlight.

    drawBeam(

        W * 0.015,

        H * 0.31,

        W * (0.34 + Math.sin(time * 0.28) * 0.07),

        H * 0.54,

        W * 0.09,

        0.12

    );


    // Right concert spotlight.

    drawBeam(

        W * 0.99,

        H * 0.34,

        W * (0.67 + Math.sin(time * 0.32) * 0.07),

        H * 0.55,

        W * 0.10,

        0.13

    );


    // Atmospheric illumination around the Earth.

    const earthX = W * 0.50;

    const earthY = H * 0.485;

    const radius = W * 0.36;

    const pulse =

        0.11 +

        Math.sin(time * 0.8) * 0.035;

    const glow =
        lightCtx.createRadialGradient(

            earthX,

            earthY,

            0,

            earthX,

            earthY,

            radius

        );

    glow.addColorStop(

        0,

        `rgba(131,185,239,${pulse})`

    );

    glow.addColorStop(

        0.5,

        `rgba(54,125,224,${pulse * 0.6})`

    );

    glow.addColorStop(

        1,

        "rgba(25,70,140,0)"

    );

    lightCtx.fillStyle = glow;

    lightCtx.fillRect(

        earthX - radius,

        earthY - radius,

        radius * 2,

        radius * 2

    );

    lightCtx.globalCompositeOperation =
        "source-over";

}


// =====================================================
// FLOATING BLUE STARDUST
// =====================================================

class Stardust {

    constructor() {

        this.reset();

    }

    reset() {

        this.x = random(W * 0.06, W * 0.94);

        this.y = random(H * 0.37, H * 0.57);

        this.vx = random(-7, 7);

        this.vy = random(-12, -3);

        this.size = random(0.7, 2.1);

        this.phase = random(0, TAU);

        this.colour = hexToRGB(

            choose(CONFIG.blues)

        );

        this.life = random(3, 8);

        this.maxLife = this.life;

    }

    update(dt, time) {

        this.x += (

            this.vx +

            Math.sin(time + this.phase) * 5

        ) * dt;

        this.y += this.vy * dt;

        this.life -= dt;

        if (

            this.life <= 0 ||

            this.y < H * 0.36 ||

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

        const alpha =

            fade *

            (

                0.25 +

                Math.sin(

                    time * 2 + this.phase

                ) ** 2 * 0.60

            );

        ctx.fillStyle =
            rgba(this.colour, alpha);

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
// INTERACTIVE BLUE PARTICLES
// =====================================================

class BlueSpark {

    constructor(x, y) {

        this.x = x;

        this.y = y;

        const angle = random(0, TAU);

        const speed = random(20, 100);

        this.vx = Math.cos(angle) * speed;

        this.vy = Math.sin(angle) * speed;

        this.size = random(0.8, 2.5);

        this.life = random(1.2, 2.8);

        this.maxLife = this.life;

        this.colour = hexToRGB(

            choose(CONFIG.whiteBlues)

        );

        this.trail = [];

    }

    update(dt) {

        this.trail.push({

            x: this.x,

            y: this.y

        });

        if (this.trail.length > 12) {

            this.trail.shift();

        }

        const drag =
            Math.pow(0.985, dt * 60);

        this.vx *= drag;

        this.vy *= drag;

        this.vy -= 4 * dt;

        this.x += this.vx * dt;

        this.y += this.vy * dt;

        this.life -= dt;

    }

    draw() {

        const alpha = clamp(

            this.life / this.maxLife,

            0, 1

        );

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

                1,

                rgba(this.colour, alpha)

            );

            ctx.strokeStyle = gradient;

            ctx.lineWidth = this.size;

            ctx.beginPath();

            ctx.moveTo(first.x, first.y);

            for (const point of this.trail) {

                ctx.lineTo(point.x, point.y);

            }

            ctx.lineTo(this.x, this.y);

            ctx.stroke();

        }

        ctx.fillStyle =
            rgba(this.colour, alpha);

        ctx.shadowColor =
            rgba(this.colour, alpha);

        ctx.shadowBlur = 6;

        ctx.beginPath();

        ctx.arc(

            this.x,

            this.y,

            this.size,

            0, TAU

        );

        ctx.fill();

        ctx.shadowBlur = 0;

    }

}


// =====================================================
// ANIMATION VARIABLES
// =====================================================

let dust = [];

let sparks = [];

let elapsed = 0;

let lastTime = 0;

let nextPulse = 1.5;


// =====================================================
// BLUE ENERGY PULSES
// =====================================================

function createPulse(x, y, count = 45) {

    for (let i = 0; i < count; i++) {

        sparks.push(new BlueSpark(x, y));

    }

    if (sparks.length > 500) {

        sparks.splice(

            0,

            sparks.length - 500

        );

    }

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


    // Living ASCII photograph.

    drawLandscape(elapsed);


    // Concert lighting.

    drawAtmosphere(elapsed);


    // Clear previous particle frame.

    ctx.clearRect(0, 0, W, H);

    ctx.globalCompositeOperation = "lighter";


    // Floating blue atmosphere.

    for (const particle of dust) {

        particle.update(dt, elapsed);

        particle.draw(elapsed);

    }


    // Gentle energy pulses above the Earth.

    if (elapsed >= nextPulse) {

        createPulse(

            W * random(0.32, 0.68),

            H * random(0.415, 0.46),

            22

        );

        nextPulse =

            elapsed + random(3.5, 5.5);

    }


    // Interactive particles.

    for (const spark of sparks) {

        spark.update(dt);

        if (spark.life > 0) {

            spark.draw();

        }

    }

    sparks = sparks.filter(

        spark => spark.life > 0

    );

    ctx.globalCompositeOperation =
        "source-over";

    requestAnimationFrame(animate);

}


// =====================================================
// AUTOMATIC IMAGE SIZING
// NO STRETCHING OR SQUEEZING
// =====================================================

function fitArtwork() {

    const ratio =

        photograph.naturalWidth /

        photograph.naturalHeight;

    const textHeight =
        dedication.getBoundingClientRect().height;

    const availableHeight = Math.max(

        160,

        window.innerHeight - textHeight - 55

    );

    const displayWidth = Math.min(

        window.innerWidth * 0.94,

        850,

        availableHeight * ratio

    );

    scene.style.width =
        `${displayWidth}px`;

    scene.style.aspectRatio =

        `${photograph.naturalWidth} / ${photograph.naturalHeight}`;

}


// =====================================================
// CLICK OR TAP FOR BLUE MAGIC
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

    createPulse(x, y, 65);

});


// =====================================================
// INITIALISE ARTWORK
// =====================================================

photograph.onload = function () {

    try {

        const scale =

            1962 /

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


        // Resize every canvas.

        for (const canvas of [

            landscapeCanvas,

            lightingCanvas,

            particleCanvas,

            asciiCanvas

        ]) {

            canvas.width = W;

            canvas.height = H;

        }


        // Preserve original image proportions.

        fitArtwork();

        window.addEventListener(

            "resize",

            fitArtwork

        );


        // Convert exact photograph to ASCII.

        createASCIIArtwork();


        // Create blue floating particles.

        for (let i = 0; i < 100; i++) {

            dust.push(new Stardust());

        }


        // Show the artwork immediately.

        landscapeCtx.drawImage(

            asciiCanvas,

            0, 0

        );

        loading.style.display = "none";

        artworkReady = true;


        // Begin animation.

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

        "Please place kanye.jpg in your project folder.";

};


// Load photograph.

photograph.src = CONFIG.image;
