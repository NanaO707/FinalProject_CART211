// everything to do with the story text, used on every page

let typingSpeed = 90;

let storyBox = document.querySelector("#typed");
let storyParagraphs = storyBox.querySelectorAll("p");
let nextButton = document.querySelector(".next");

// words that get their own style when they are typed
let styledWords = [
    { words: " or constructed", tag: "s", className: "strike" },
    { words: "stars aligned", tag: "strong", className: "trigger" },
    { words: "a glowing ball", tag: "strong", className: "trigger" },
    { words: "thin, transparent threads", tag: "strong", className: "trigger" },
    { words: "against my will", tag: "strong", className: "trigger" },
    { words: "hollow eyes", tag: "strong", className: "trigger" },
    { words: "bursting and enchanting hue", tag: "strong", className: "trigger hue" },
    { words: "bleed uncontrollably", tag: "strong", className: "trigger blue" },
    { words: "glass jars", tag: "strong", className: "trigger" },
    { words: "slipping off", tag: "strong", className: "trigger blue" },
    { words: "unsystematic cracks", tag: "strong", className: "trigger blue" },
    { words: "blue hue", tag: "strong", className: "trigger blue" }
];

let typeCursor = document.createElement("span");
typeCursor.className = "cursor";

// everything typed so far, and the things each page wants to happen on certain words
let typedSoFar = "";
let wordEvents = [];

function whenTyped(words, doThis) {
    wordEvents.push({ words: words, doThis: doThis, done: false });
}

function checkWordEvents() {
    for (let i = 0; i < wordEvents.length; i++) {
        let event = wordEvents[i];
        if (!event.done && typedSoFar.includes(event.words)) {
            event.done = true;
            event.doThis();
        }
    }
}

function pause(ms) {
    return new Promise(function (resolve) {
        setTimeout(resolve, ms);
    });
}

function makeLetter(character, index) {
    let span = document.createElement("span");
    span.className = "ch";
    span.textContent = character;
    span.dataset.index = index;
    return span;
}

// turns the paragraph text into one span per letter
function buildParagraph(p, text) {
    p.textContent = "";
    let i = 0;

    while (i < text.length) {
        let styled = null;
        for (let s = 0; s < styledWords.length; s++) {
            if (!styledWords[s].placed && text.startsWith(styledWords[s].words, i)) {
                styled = styledWords[s];
            }
        }

        if (styled) {
            styled.placed = true;
            let wrapper = document.createElement(styled.tag);
            wrapper.dataset.style = styled.className;
            for (let c = 0; c < styled.words.length; c++) {
                wrapper.appendChild(makeLetter(text[i], i));
                i++;
            }
            p.appendChild(wrapper);
        } else {
            p.appendChild(makeLetter(text[i], i));
            i++;
        }
    }
}

function showLetter(span) {
    span.classList.add("on");
    span.after(typeCursor);

    // when the last letter of a styled word shows up, give the word its style
    let wrapper = span.parentElement;
    let wrapperLetters = wrapper.querySelectorAll(".ch");
    if (wrapper.dataset.style && span === wrapperLetters[wrapperLetters.length - 1]) {
        let classes = wrapper.dataset.style.split(" ");
        for (let i = 0; i < classes.length; i++) {
            wrapper.classList.add(classes[i]);
        }
    }

    if (span.dataset.index !== "-1") {
        typedSoFar += span.textContent;
        checkWordEvents();
    }
}

// types a wrong word, waits, then deletes it
async function typeFakeWord(beforeLetter, fakeWord, colour) {
    let fake = document.createElement("span");
    fake.className = "fake " + colour;
    beforeLetter.before(fake);

    for (let i = 0; i < fakeWord.length; i++) {
        let span = makeLetter(fakeWord[i], -1);
        fake.appendChild(span);
        showLetter(span);
        await pause(typingSpeed);
    }

    await pause(900);

    let fakeLetters = fake.querySelectorAll(".ch");
    for (let i = fakeLetters.length - 1; i >= 0; i--) {
        fakeLetters[i].remove();
        if (i > 0) {
            fakeLetters[i - 1].after(typeCursor);
        } else {
            fake.before(typeCursor);
        }
        await pause(typingSpeed * 0.7);
    }

    fake.remove();
    await pause(300);
}

async function typeParagraph(p) {
    let text = p.textContent.replace(/\s+/g, " ").trim();
    let realWord = p.dataset.real;
    let fakeWord = p.dataset.fake;
    let fakeColour = p.dataset.colour || "blue";
    let fakeSpot = -1;
    if (realWord) {
        fakeSpot = text.indexOf(realWord);
    }

    buildParagraph(p, text);

    let letters = p.querySelectorAll(".ch");
    for (let i = 0; i < letters.length; i++) {
        if (fakeWord && Number(letters[i].dataset.index) === fakeSpot) {
            await typeFakeWord(letters[i], fakeWord, fakeColour);
        }
        showLetter(letters[i]);
        await pause(typingSpeed);
    }
}

async function startStory() {
    if (nextButton) {
        nextButton.classList.add("waiting");
    }

    for (let i = 0; i < storyParagraphs.length; i++) {
        storyParagraphs[i].style.visibility = "hidden";
    }

    await pause(800);

    for (let i = 0; i < storyParagraphs.length; i++) {
        let p = storyParagraphs[i];

        // some paragraphs wait until the reader does something
        while (p.dataset.wait && !document.body.classList.contains(p.dataset.wait)) {
            await pause(200);
        }

        p.style.visibility = "visible";
        await typeParagraph(p);
        await pause(600);
    }

    typeCursor.remove();

    if (nextButton) {
        nextButton.classList.remove("waiting");
        nextButton.classList.add("appear");
    }
}

// the story paragraphs as plain text, so words can be found by their position
let originalText = [];
for (let i = 0; i < storyParagraphs.length; i++) {
    originalText.push(storyParagraphs[i].textContent.replace(/\s+/g, " ").trim());
}

// adds a class to the letters of some words in a paragraph
function markWords(paragraphNumber, words, className) {
    let start = originalText[paragraphNumber].indexOf(words);
    let letters = storyParagraphs[paragraphNumber].querySelectorAll(".ch");

    for (let i = 0; i < letters.length; i++) {
        let index = Number(letters[i].dataset.index);
        if (index >= start && index < start + words.length) {
            if (className === "redacted") {
                lockWidth(letters[i]);
                letters[i].classList.add("blue");
            }
            letters[i].classList.add(className);
        }
    }
}

// lights a word up or turns it back off (pendulum page)
function lightWord(word, on) {
    let start = originalText[0].indexOf(word);
    let letters = storyParagraphs[0].querySelectorAll(".ch");

    for (let i = 0; i < letters.length; i++) {
        let index = Number(letters[i].dataset.index);
        if (index >= start && index < start + word.length) {
            letters[i].classList.toggle("blue", on);
        }
    }
}


// censored words (censored comms page)
let codeGlyphs = "#$%&@?!=+*<>/|[]{}~^ЖЯШЩФЮБДЛ░▒▓■▲◆●¶§ΣΩλ";

// keep the word the same width so the sentence doesn't jump around
function lockWidth(element) {
    element.style.width = element.getBoundingClientRect().width + "px";
    element.dataset.length = element.textContent.length;
    if (element.textContent === " ") {
        element.dataset.space = "yes";
    }
}

// censored words keep scrambling into code
setInterval(function () {
    let censored = document.querySelectorAll(".redacted");
    for (let i = 0; i < censored.length; i++) {
        let length = Number(censored[i].dataset.length) || 1;
        let text = "";
        for (let c = 0; c < length; c++) {
            if (censored[i].dataset.space === "yes") {
                text += " ";
            } else {
                text += codeGlyphs[Math.floor(Math.random() * codeGlyphs.length)];
            }
        }
        censored[i].textContent = text;
    }
}, 90);

if (document.body.classList.contains("censoredcomms")) {
    whenTyped("alive", function () {
        markWords(0, "alive", "redacted");
    });

    whenTyped("something weird", function () {
        markWords(0, "something weird", "redacted");
    });

    whenTyped("hear me", function () {
        markWords(1, "hear me", "redacted");
    });

    whenTyped("Hello?", function () {
        markWords(1, "Hello?", "loud1");
    });

    whenTyped("Hello!", function () {
        markWords(1, "Hello!", "loud2");
    });

    whenTyped("Hello world?", function () {
        markWords(1, "Hello world?", "code");
        markWords(1, "Hello world?", "blue");
    });
}

// types a line of text one letter at a time
async function typeLine(box, text) {
    let line = document.createElement("span");
    box.appendChild(line);
    for (let i = 0; i < text.length; i++) {
        line.textContent += text[i];
        await pause(40);
    }
}

// letters getting knocked around (caged bird page)

// wraps every word in a span so its letters can move without breaking the word
function groupWords() {
    for (let i = 0; i < storyParagraphs.length; i++) {
        let p = storyParagraphs[i];
        if (p.dataset.grouped || !p.querySelector(".ch")) continue;
        p.dataset.grouped = "yes";

        let word = null;
        let nodes = Array.from(p.childNodes);
        for (let n = 0; n < nodes.length; n++) {
            let node = nodes[n];
            let isLetter = node.classList && node.classList.contains("ch");
            if (isLetter && node.textContent !== " ") {
                if (word === null) {
                    word = document.createElement("span");
                    word.className = "word";
                    node.before(word);
                }
                word.appendChild(node);
            } else {
                // a styled word (like "blue hue") already moves as one piece
                if (node.dataset && node.dataset.style) {
                    node.classList.add("word");
                }
                word = null;
            }
        }
    }
}

// every hit knocks the letters a bit further out of place
function scatterLetters(strength) {
    groupWords();
    let letters = storyBox.querySelectorAll(".word .ch.on");

    for (let i = 0; i < letters.length; i++) {
        let letter = letters[i];
        let x = Number(letter.dataset.x || 0) + (Math.random() - 0.5) * 16 * strength;
        let y = Number(letter.dataset.y || 0) + (Math.random() - 0.5) * 14 * strength;
        let turn = Number(letter.dataset.turn || 0) + (Math.random() - 0.5) * 30 * strength;
        x = Math.max(-24, Math.min(24, x));
        y = Math.max(-18, Math.min(18, y));
        turn = Math.max(-55, Math.min(55, turn));

        letter.dataset.x = x;
        letter.dataset.y = y;
        letter.dataset.turn = turn;
        letter.style.transform = "translate(" + x + "px, " + y + "px) rotate(" + turn + "deg)";
        letter.style.opacity = 1 - Math.min(0.55, Math.hypot(x, y) / 70);
    }

    storyBox.classList.remove("jolt");
    void storyBox.offsetWidth;
    storyBox.classList.add("jolt");
}

// every letter goes back to normal
function settleLetters() {
    storyBox.classList.add("settling");
    let letters = storyBox.querySelectorAll(".ch");
    for (let i = 0; i < letters.length; i++) {
        letters[i].style.transform = "";
        letters[i].style.opacity = "";
    }
}


// at the very end of the story the letters dissolve one by one (submerged page)
if (document.body.classList.contains("submerged")) {
    whenTyped("ceasing to exist.", function () {
        setTimeout(function () {
            let letters = storyBox.querySelectorAll(".ch");
            for (let i = 0; i < letters.length; i++) {
                letters[i].style.transitionDelay = Math.random() * 4 + "s";
            }
            storyBox.classList.add("dissolve");
        }, 3000);
    });
}


startStory();
