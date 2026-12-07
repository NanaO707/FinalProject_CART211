let cageBox = document.querySelector(".cagebox");
let padlock = document.querySelector(".padlock");
let key = document.querySelector(".key");

let jammed = false;
let clangs = 0;
let side = 1;
let sound = null;


// sound, based on Bibitte Beat
// Bibitte Beat · © 2026 Israël Dupuis — original idea and code · israeldupuis.com
// chiptune notes from a pulse wave, sent through a filter and a compressor
let output = null;
let pulseWave = null;

// sound only works after the reader clicks something on the page
function startSound() {
    if (sound !== null) return;
    sound = new AudioContext();

    output = sound.createGain();
    output.gain.value = 0.5;
    let filter = sound.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 7200;
    let compressor = sound.createDynamicsCompressor();
    output.connect(filter);
    filter.connect(compressor);
    compressor.connect(sound.destination);

    // a pulse wave that is "on" 25% of the time
    let real = new Float32Array(48);
    let imag = new Float32Array(48);
    for (let i = 1; i < 48; i++) {
        real[i] = Math.sin(2 * Math.PI * i * 0.25) / (i * Math.PI);
        imag[i] = (1 - Math.cos(2 * Math.PI * i * 0.25)) / (i * Math.PI);
    }
    pulseWave = sound.createPeriodicWave(real, imag);
}

window.addEventListener("pointerdown", startSound);
window.addEventListener("keydown", startSound);

// plays one short note
function playNote(frequency, muffled) {
    let now = sound.currentTime;
    let tone = sound.createOscillator();
    let volume = sound.createGain();
    let length = 0.22;

    if (muffled) {
        tone.type = "triangle";
        length = 0.15;
    } else {
        tone.setPeriodicWave(pulseWave);
    }

    tone.frequency.setValueAtTime(frequency, now);
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(0.2, now + 0.006);
    volume.gain.exponentialRampToValueAtTime(0.0008, now + length);

    tone.connect(volume);
    volume.connect(output);
    tone.start(now);
    tone.stop(now + length + 0.03);
}

// a clink is two high notes played together (C6 and G5)
// the key under the lock makes it two low soft notes instead (D3 and A2)
function clink(muffled) {
    if (sound === null) return;
    if (muffled) {
        playNote(146.83, true);
        playNote(110.0, true);
    } else {
        playNote(1046.5, false);
        playNote(783.99, false);
    }
}


// removes a class and adds it back so its animation plays again
function replay(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
}

// the padlock hits the cage: sound, wobble, shake, and the letters get knocked loose
function clang(loudness) {
    clangs++;
    clink(false);

    side = -side;
    padlock.style.setProperty("--swing", side * loudness);
    replay(padlock, "wobble");
    replay(cageBox, "rattle");

    scatterLetters(Math.min(1, 0.3 + clangs * 0.12));
}

// keeps clanging at uneven times until the key is jammed in
function keepClanging() {
    if (jammed) return;
    clang(0.5 + Math.random() * 0.5);
    setTimeout(keepClanging, 1500 + Math.random() * 1300);
}

whenTyped("giant padlock", function () {
    padlock.classList.add("dropped");
    setTimeout(function () {
        clang(1);
        setTimeout(keepClanging, 1800);
    }, 500);
});

whenTyped("rattling against it.", function () {
    key.classList.add("found");
});


// dragging (or clicking) the key onto the padlock
let keyHeld = false;
let keyMoved = 0;
let keyStartX = 0;
let keyStartY = 0;

key.addEventListener("pointerdown", function (event) {
    if (!key.classList.contains("found") || jammed) return;
    event.preventDefault();
    keyHeld = true;
    keyMoved = 0;
    keyStartX = event.clientX;
    keyStartY = event.clientY;
    key.classList.add("held");
    key.setPointerCapture(event.pointerId);
});

key.addEventListener("pointermove", function (event) {
    if (!keyHeld) return;
    keyMoved = Math.hypot(event.clientX - keyStartX, event.clientY - keyStartY);
    key.style.left = event.clientX + "px";
    key.style.top = event.clientY + "px";
});

key.addEventListener("pointerup", function (event) {
    if (!keyHeld) return;
    keyHeld = false;
    key.classList.remove("held");

    let lock = padlock.getBoundingClientRect();
    let lockX = lock.left + lock.width / 2;
    let lockY = lock.top + lock.height / 2;
    let distance = Math.hypot(event.clientX - lockX, event.clientY - lockY);

    if (distance < cageBox.offsetWidth * 0.35 || keyMoved < 6) {
        jamKey();
    } else {
        key.style.left = "";
        key.style.top = "";
    }
});

// the key goes under the padlock and everything goes quiet
function jamKey() {
    jammed = true;
    key.classList.remove("found");
    key.style.left = "";
    key.style.top = "";
    cageBox.appendChild(key);
    key.classList.add("stuck");

    setTimeout(function () {
        clink(true);
        settleLetters();
    }, 700);

    setTimeout(function () {
        document.body.classList.add("jammed");
    }, 2200);
}
