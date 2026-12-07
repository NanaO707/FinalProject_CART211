let swinger = document.querySelector(".swing");

let angle = 0;
let swingSpeed = 0;
let held = false;
let swinging = false;

swinger.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    held = true;
    swinging = true;
    swinger.classList.add("held");
});

// while held, the line points at the mouse
window.addEventListener("pointermove", function (event) {
    if (!held) return;
    let box = swinger.getBoundingClientRect();
    let pivotX = box.left + box.width / 2;
    let mouseAngle = Math.atan2(-(event.clientX - pivotX), event.clientY);
    angle = Math.max(-0.85, Math.min(0.85, mouseAngle));
    swingSpeed = 0;
});

window.addEventListener("pointerup", function () {
    held = false;
    swinger.classList.remove("held");
});

function swing() {
    // gravity pulls it back to the middle, so it swings forever
    if (!held && swinging) {
        let pull = 2400 / swinger.offsetHeight;
        swingSpeed -= pull * Math.sin(angle) / 60;
        angle += swingSpeed / 60;
    }

    swinger.style.rotate = angle + "rad";

    lightWord("left", angle > 0.08);
    lightWord("right", angle < -0.08);

    requestAnimationFrame(swing);
}

requestAnimationFrame(swing);

whenTyped("pendulum", function () {
    if (!swinging) {
        swinging = true;
        swingSpeed = 1.3;
    }
});

// the ball turns into the little guy
whenTyped("laws of this place", function () {
    document.body.classList.add("became");
});
