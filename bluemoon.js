let glass = document.querySelector(".glass");

// the moonlight follows the mouse, a little behind it
let targetX = 0;
let targetY = 0;
let lightX = null;
let lightY = null;

function aimLight(x, y) {
    let box = glass.getBoundingClientRect();
    targetX = x - box.left;
    targetY = y - box.top;
}

window.addEventListener("pointermove", function (event) {
    aimLight(event.clientX, event.clientY);
});

window.addEventListener("touchmove", function (event) {
    aimLight(event.touches[0].clientX, event.touches[0].clientY);
}, { passive: true });

function moveLight() {
    if (lightX === null) {
        let box = glass.getBoundingClientRect();
        targetX = box.width / 2;
        targetY = box.height * 0.4;
        lightX = targetX;
        lightY = targetY;
    }

    lightX += (targetX - lightX) * 0.12;
    lightY += (targetY - lightY) * 0.12;

    glass.style.setProperty("--x", lightX + "px");
    glass.style.setProperty("--y", lightY + "px");

    requestAnimationFrame(moveLight);
}

requestAnimationFrame(moveLight);

whenTyped("hollow eyes", function () {
    document.body.classList.add("eye");
});

whenTyped("bursting and enchanting hue", function () {
    document.body.classList.add("eye");
    document.body.classList.add("moonblue");
    document.querySelector(".hue").classList.add("blue");
});
