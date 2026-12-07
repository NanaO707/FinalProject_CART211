let svg = document.querySelector(".stage svg");
let svgSpace = "http://www.w3.org/2000/svg";

// where each string starts (on a finger) and where it ends, in the photo's pixels
let stringEnds = [
    [62, 627, 137, 984],
    [170, 656, 191, 915],
    [250, 566, 276, 1086],
    [341, 621, 347, 826],
    [446, 664, 423, 997],
    [518, 588, 487, 1030],
    [624, 655, 575, 985]
];

let hangDown = 74;
let puppets = [];
let dragged = null;
let windMode = "still";
let lastTug = 0;

for (let i = 0; i < stringEnds.length; i++) {
    let startX = stringEnds[i][0];
    let startY = stringEnds[i][1];
    let endX = stringEnds[i][2];
    let endY = stringEnds[i][3];

    // keep going in the same direction as the drawn string
    let slope = (endX - startX) / (endY - startY);
    let restX = endX + slope * hangDown;
    let restY = endY + hangDown;

    let line = document.createElementNS(svgSpace, "line");
    line.setAttribute("x1", startX);
    line.setAttribute("y1", startY);
    svg.appendChild(line);

    let shape = document.createElementNS(svgSpace, "g");
    shape.setAttribute("class", "blob");
    shape.innerHTML =
        '<rect class="hit" x="-16" y="-40" width="44" height="106" rx="10" />' +
        '<image href="assets/little-guy.png" x="-3.4" y="-34.3" width="23.4" height="98" />';
    svg.appendChild(shape);

    let puppet = {
        anchorX: startX,
        anchorY: startY,
        restX: restX,
        restY: restY,
        x: restX,
        y: restY,
        oldX: restX,
        oldY: restY,
        length: Math.hypot(restX - startX, restY - startY),
        tilt: 0,
        spin: 0,
        held: false,
        seed: i * 1.7,
        line: line,
        shape: shape
    };

    shape.addEventListener("pointerdown", function (event) {
        event.preventDefault();
        dragged = puppet;
        puppet.held = true;
    });

    puppets.push(puppet);
}

// changes mouse position into the svg's coordinates
function mouseToSvg(event) {
    let point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
}

window.addEventListener("pointermove", function (event) {
    if (!dragged) return;
    let point = mouseToSvg(event);
    dragged.oldX = dragged.x;
    dragged.oldY = dragged.y;
    dragged.x = point.x;
    dragged.y = point.y;
});

window.addEventListener("pointerup", function () {
    if (!dragged) return;
    dragged.held = false;
    dragged = null;
});

whenTyped("thin, transparent threads", function () {
    windMode = "sway";
});

whenTyped("against my will", function () {
    windMode = "tug";
});

function movePuppets(now) {
    let time = now / 1000;

    // every so often the strings pull on random puppets
    if (windMode === "tug" && now - lastTug > 1600) {
        lastTug = now;
        for (let i = 0; i < puppets.length; i++) {
            if (Math.random() < 0.6 && !puppets[i].held) {
                puppets[i].oldX -= (Math.random() - 0.5) * 14;
                puppets[i].oldY += Math.random() * 6;
            }
        }
    }

    for (let i = 0; i < puppets.length; i++) {
        let p = puppets[i];

        if (!p.held) {
            let moveX = (p.x - p.oldX) * 0.985;
            let moveY = (p.y - p.oldY) * 0.985;
            p.oldX = p.x;
            p.oldY = p.y;

            let wind = 0;
            if (windMode !== "still") {
                wind = Math.sin(time * 0.7 + p.seed) * 0.05;
            }

            p.x += moveX + (p.restX - p.x) * 0.0015 + wind;
            p.y += moveY + 0.35;

            // the string can't stretch
            let dx = p.x - p.anchorX;
            let dy = p.y - p.anchorY;
            let distance = Math.hypot(dx, dy);
            if (distance > p.length) {
                let pull = (distance - p.length) * 0.25;
                p.x -= (dx / distance) * pull;
                p.y -= (dy / distance) * pull;
            }
        }

        // lean the body the way the string is pulling
        let angle = Math.atan2(p.x - p.anchorX, p.y - p.anchorY) * 180 / Math.PI;
        let target = Math.max(-70, Math.min(70, -angle));
        p.spin += (target - p.tilt) * 0.04;
        p.spin *= 0.88;
        p.tilt += p.spin;

        p.line.setAttribute("x2", p.x);
        p.line.setAttribute("y2", p.y);
        p.shape.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(" + p.tilt + ")");
    }

    requestAnimationFrame(movePuppets);
}

requestAnimationFrame(movePuppets);
