
document.addEventListener("DOMContentLoaded", () => {

    // =================================
    // LOGO INTRO ANIMATION
    // =================================

    const intro = document.getElementById("intro");

    if (intro) {
        setTimeout(() => {
            intro.classList.add("hide-intro");

            // Animation complete hone ke baad intro remove
            setTimeout(() => {
                intro.style.display = "none";
                document.documentElement.classList.remove("show-intro");
            }, 500);

        }, 2000);
    }


    // =================================
    // SHARE EXPERIENCE BUTTON
    // =================================

    const feedbackButton = document.querySelector(".feedback-btn");

    if (feedbackButton) {
        feedbackButton.addEventListener("click", () => {
            window.location.href = "/feedback";
        });
    }

});
