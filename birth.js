let sky = document.querySelector(".stars");
let tunnel = document.querySelector(".bg");

// scatters stars around, then lines them up across the top
function alignStars() {
    let total = 45;
    let stars = [];

    for (let i = 0; i < total; i++) {
        let star = document.createElement("span");
        let size = 1 + Math.random() * 2.5;
        star.className = "star";
        star.style.width = size + "px";
        star.style.height = size + "px";
        star.style.left = Math.random() * 100 + "vw";
        star.style.top = Math.random() * 60 + "vh";
        if (Math.random() < 0.5) {
            star.style.backgroundColor = "rgb(255, 255, 255)";
        } else {
            star.style.backgroundColor = "rgb(150, 150, 150)";
        }
        star.style.animationDelay = Math.random() * 2.5 + "s, " + Math.random() * 3 + "s";
        sky.appendChild(star);
        stars.push(star);
    }

    setTimeout(function () {
        for (let i = 0; i < stars.length; i++) {
            let t = i / (total - 1);
            stars[i].style.left = 6 + t * 88 + "vw";
            stars[i].style.top = 24 - t * 14 + "vh";
        }
    }, 4500);
}

whenTyped("stars aligned", alignStars);

whenTyped("a glowing ball", function () {
    tunnel.classList.add("grow");
});
