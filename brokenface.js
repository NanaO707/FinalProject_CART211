let face = document.querySelector(".face");
let pieces = document.querySelectorAll(".piece");
let hint = document.querySelector(".hint");
let keyShard = document.querySelector(".key");

// put each piece in its spot on the face
for (let i = 0; i < pieces.length; i++) {
    let piece = pieces[i];
    piece.style.left = (piece.dataset.col - 1) * 33.333 + "%";
    piece.style.top = piece.dataset.row * 50 + "%";
    piece.addEventListener("click", function () {
        putBack(piece);
    });
}

// the pieces fall and spread out along the bottom of the screen
function breakFace() {
    face.classList.add("shattered");

    let box = face.getBoundingClientRect();
    let phone = window.innerWidth <= 720;
    let floorLeft = Math.max(10, box.left - box.width * 0.25);
    let floorWidth = box.width * 1.5;
    if (phone) {
        floorLeft = 0;
        floorWidth = window.innerWidth;
    }

    let spots = [0, 1, 2, 3, 4, 5];
    spots.sort(function () {
        return Math.random() - 0.5;
    });

    for (let i = 0; i < pieces.length; i++) {
        let piece = pieces[i];
        let home = piece.getBoundingClientRect();
        let floorX = floorLeft + floorWidth * (spots[i] + 0.5) / 6;
        let floorY = window.innerHeight - home.height * 0.35 - Math.random() * 30;
        if (phone) {
            floorY = window.innerHeight - home.height * 0.3 - Math.random() * 30;
        }
        let moveX = floorX - (home.left + home.width / 2);
        let moveY = floorY - (home.top + home.height / 2);
        let turn = (Math.random() - 0.5) * 80;

        piece.style.transitionDelay = i * 0.12 + "s";
        piece.style.transform = "translate(" + moveX + "px, " + moveY + "px) rotate(" + turn + "deg) scale(0.5)";
        piece.style.zIndex = 10 + spots[i];
        piece.classList.add("loose");
    }
}

function putBack(piece) {
    if (!piece.classList.contains("loose")) return;

    piece.style.transitionDelay = "0s";
    piece.style.transform = "";
    piece.style.zIndex = "";
    piece.classList.remove("loose");

    if (face.querySelectorAll(".loose").length === 0) {
        face.classList.add("mended");
        document.body.classList.add("mended");
        hint.classList.remove("show");
    }
}

function shakeScreen(className) {
    document.body.classList.remove("impact", "impacthard");
    void document.body.offsetWidth;
    document.body.classList.add(className);
}

whenTyped("slipping off", function () {
    face.classList.add("slipping");
});

whenTyped("broken pieces", breakFace);

whenTyped("pavement floor", function () {
    shakeScreen("impact");
});

whenTyped("hefty", function () {
    shakeScreen("impacthard");
});

whenTyped("cracks", function () {
    face.classList.add("cracking");
    hint.classList.add("show");
});

// once the face is back together, the key falls into view
whenTyped("tiny shard", function () {
    keyShard.classList.add("found");
});

whenTyped("distorted key", function () {
    keyShard.classList.add("distort");
});
