let continueButton = document.querySelector(".next");
let systemLine = document.querySelector(".console");
let sayForm = document.querySelector(".say");
let sayInput = document.querySelector(".say input");

continueButton.classList.add("locked");

whenTyped("Hello world?", function () {
    setTimeout(openChannel, 1800);
});


let room = document.querySelector(".room");


// the system talks back after "Hello world?"
let consoleLines = [
    "> run being.exe",
    "> output received. 3 phrases withheld.",
    "> channel open"
];

async function openChannel() {
    await pause(1800);

    document.body.classList.add("open");
    for (let i = 0; i < consoleLines.length; i++) {
        await typeLine(systemLine, consoleLines[i]);
        await pause(600);
    }
    sayForm.classList.add("ready");
    sayInput.focus({ preventScroll: true });
}

// whatever the reader types gets censored too
sayForm.addEventListener("submit", function (event) {
    event.preventDefault();
    let message = sayInput.value.trim();
    if (message === "") return;
    sayInput.value = "";

    sendSignal();

    // once the signal reaches the code figure, the reader can move on
    setTimeout(function () {
        continueButton.classList.remove("locked");
    }, 1800);
});


// a dot of light travels from the white figure to the code figure
let signal = document.querySelector(".signal");

function sendSignal() {
    signal.classList.remove("travel");
    void signal.offsetWidth;
    signal.classList.add("travel");

    // when it arrives the code figure glitches
    setTimeout(function () {
        room.classList.add("hit");
    }, 1600);
    setTimeout(function () {
        room.classList.remove("hit");
    }, 2800);
}
