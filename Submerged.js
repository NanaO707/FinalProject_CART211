// after the first paragraph, the sea slowly fades in
whenTyped("all at once.", function () {
    setTimeout(function () {
        document.body.classList.add("plunge");
    }, 1800);

    setTimeout(function () {
        document.body.classList.add("deepbluesea");
    }, 5800);
});
