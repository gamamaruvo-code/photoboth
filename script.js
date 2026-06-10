const video = document.getElementById("video");
const captureBtn = document.getElementById("captureBtn");
const downloadBtn = document.getElementById("downloadBtn");
const preview = document.getElementById("preview");
const countdown = document.getElementById("countdown");

const captureCanvas = document.getElementById("captureCanvas");
const finalCanvas = document.getElementById("finalCanvas");

let finalImage = "";

/* =========================
   CAMERA
========================= */

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "user"
            },
            audio: false
        });

        video.srcObject = stream;
    } catch (error) {
        console.error(error);
        alert("Không thể truy cập camera.");
    }
}

startCamera();

/* =========================
   UTILS
========================= */

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/* =========================
   COUNTDOWN
========================= */

async function countdownShot() {

    for (let i = 3; i >= 1; i--) {

        countdown.innerHTML = i;

        await sleep(1000);
    }

    countdown.innerHTML = "📸";

    await sleep(500);

    countdown.innerHTML = "";
}

/* =========================
   TAKE PHOTO
========================= */

function capturePhoto() {

    const ctx = captureCanvas.getContext("2d");

    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;

    ctx.clearRect(
        0,
        0,
        captureCanvas.width,
        captureCanvas.height
    );

    // Lật ngược lại trước khi lưu
    ctx.save();

    ctx.translate(captureCanvas.width, 0);
    ctx.scale(-1, 1);

    ctx.drawImage(
        video,
        0,
        0,
        captureCanvas.width,
        captureCanvas.height
    );

    ctx.restore();

    return captureCanvas.toDataURL("image/png");
}

/* =========================
   BUTTON CLICK
========================= */

captureBtn.addEventListener("click", async () => {

    captureBtn.disabled = true;
    captureBtn.innerText = "Đang chụp...";

    const photos = [];

    for (let i = 0; i < 4; i++) {

        await countdownShot();

        photos.push(
            capturePhoto()
        );

        await sleep(700);
    }

    createPhotobooth(photos);

    captureBtn.disabled = false;
    captureBtn.innerText = "📸 Chụp 4 Ảnh";
});

/* =========================
   CREATE PHOTOBOOTH
========================= */

function createPhotobooth(images) {

    const ctx = finalCanvas.getContext("2d");

    const WIDTH = 600;
    const HEIGHT = 1550;

    finalCanvas.width = WIDTH;
    finalCanvas.height = HEIGHT;

    /* nền */

    ctx.fillStyle = "#fff6fa";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    /* viền ngoài */

    ctx.fillStyle = "#ffc7da";
    ctx.fillRect(15, 15, WIDTH - 30, HEIGHT - 30);

    /* nền trắng */

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(30, 30, WIDTH - 60, HEIGHT - 60);

    /* tiêu đề */

    ctx.fillStyle = "#ff6b9a";
    ctx.font = "bold 36px Arial";

    ctx.fillText(
        "📸 PHOTOBOOTH",
        145,
        70
    );

    let loadedCount = 0;

    images.forEach((src, index) => {

        const img = new Image();

        img.onload = () => {

            const y = 120 + (index * 330);

            ctx.drawImage(
                img,
                60,
                y,
                480,
                280
            );

            /* viền ảnh */

            ctx.strokeStyle = "#ffb7cf";
            ctx.lineWidth = 5;

            ctx.strokeRect(
                60,
                y,
                480,
                280
            );

            loadedCount++;

            if (loadedCount === images.length) {

                decorateStrip();

                finalImage =
                    finalCanvas.toDataURL("image/png");

                preview.src = finalImage;

                downloadBtn.href = finalImage;
                downloadBtn.style.display = "inline-block";
            }
        };

        img.src = src;
    });

    function decorateStrip() {

        ctx.font = "40px Arial";

        ctx.fillText("🌈", 30, 70);
        ctx.fillText("💕", 520, 70);

        ctx.fillText("⭐", 30, 1510);
        ctx.fillText("🌸", 520, 1510);

        ctx.font = "24px Arial";

        ctx.fillStyle = "#ff7fa8";

        ctx.fillText(
            "Made with ❤️",
            210,
            1510
        );
    }
}