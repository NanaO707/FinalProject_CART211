let bloodStage = document.querySelector(".portrait");

// -1 means the blood runs down the left side, 1 means the right
let wantedSide = -1;
let side = -1;

window.addEventListener("pointermove", function (event) {
    let box = bloodStage.getBoundingClientRect();
    let noseX = box.left + box.width * 0.54;
    if (event.clientX < noseX) {
        wantedSide = -1;
    } else {
        wantedSide = 1;
    }
});

function leanBlood() {
    side += (wantedSide - side) * 0.04;
    bloodStage.style.setProperty("--right", (side + 1) / 2);
    requestAnimationFrame(leanBlood);
}

requestAnimationFrame(leanBlood);

whenTyped("glass jars", function () {
    document.body.classList.add("jars");
});
