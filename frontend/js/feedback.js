
// =================================
// STAR RATING SYSTEM
// =================================

const starContainers = document.querySelectorAll(".stars");

starContainers.forEach(container => {

    const ratingName = container.dataset.name;

    const hiddenInput = document.createElement("input");
    hiddenInput.type = "hidden";
    hiddenInput.name = ratingName;
    hiddenInput.value = "";

    container.appendChild(hiddenInput);

    // Stars: 5 4 3 2 1
    for (let i = 5; i >= 1; i--) {

        const star = document.createElement("button");

        star.type = "button";
        star.className = "star";
        star.textContent = "★";
        star.dataset.value = i;

        star.addEventListener("click", () => {

            const selectedRating = Number(star.dataset.value);

            hiddenInput.value = selectedRating;

            container.querySelectorAll(".star").forEach(item => {

                const value = Number(item.dataset.value);

                item.classList.toggle(
                    "active",
                    value <= selectedRating
                );

            });

            clearError(container);
        });

        container.appendChild(star);
    }

});


// =================================
// FORM VALIDATION
// =================================

const feedbackForm = document.getElementById("feedbackForm");
const formError = document.getElementById("formError");

function createErrorElement(element) {

    const error = document.createElement("p");
    error.className = "field-error";
    error.style.display = "none";

    element.insertAdjacentElement("afterend", error);

    return error;
}

function showError(element, message) {

    let error = element.nextElementSibling;

    if (!error || !error.classList.contains("field-error")) {
        error = createErrorElement(element);
    }

    error.textContent = message;
    error.style.display = "block";
}

function clearError(element) {

    const error = element.nextElementSibling;

    if (error && error.classList.contains("field-error")) {
        error.textContent = "";
        error.style.display = "none";
    }
}


// Error locations
const overallOptions = document.querySelector(".emoji-options");
const foodSelect = document.getElementById("favoriteFood");


// Clear errors when user makes a selection

document.querySelectorAll('input[name="overall_rating"]').forEach(input => {
    input.addEventListener("change", () => clearError(overallOptions));
});

foodSelect.addEventListener("change", () => clearError(foodSelect));


// Validate on submit

feedbackForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    let isValid = true;
    let firstInvalidElement = null;

    if (formError) {
        formError.style.display = "none";
        formError.textContent = "";
    }

    function checkField(element, condition, message) {

        if (!condition) {
            showError(element, message);
            isValid = false;

            if (!firstInvalidElement) {
                firstInvalidElement = element;
            }

        } else {
            clearError(element);
        }
    }

    // 1. Overall experience
    const overallRating = document.querySelector(
        'input[name="overall_rating"]:checked'
    );

    checkField(
        overallOptions,
        !!overallRating,
        "Please select your overall experience."
    );

    // 2. Favourite food
    checkField(
        foodSelect,
        foodSelect.value !== "",
        "Please select your favourite food."
    );

    // 3. Star ratings
    starContainers.forEach(container => {

        const ratingInput = container.querySelector(
            'input[type="hidden"]'
        );

        const ratingName = container.dataset.name;

        const ratingLabels = {
            taste_rating: "Food Taste",
            quality_rating: "Food Quality",
            service_rating: "Service",
            packaging_rating: "Packaging"
        };

        checkField(
            container,
            ratingInput.value !== "",
            `Please rate ${ratingLabels[ratingName]}.`
        );

    });

    // Final result
    
    // Final result
    if (!isValid) {

        if (formError) {
            formError.textContent = "Please complete all required fields.";
            formError.style.display = "block";
        }

        firstInvalidElement.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        return;
    }

    // =================================
    // SEND DATA TO BACKEND
    // =================================

    const submitButton = feedbackForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    const feedbackData = {
        overall_rating: Number(overallRating.value),

        favorite_food: foodSelect.value,

        taste_rating: Number(
            document.querySelector('[data-name="taste_rating"] input[type="hidden"]').value
        ),

        quality_rating: Number(
            document.querySelector('[data-name="quality_rating"] input[type="hidden"]').value
        ),

        service_rating: Number(
            document.querySelector('[data-name="service_rating"] input[type="hidden"]').value
        ),

        packaging_rating: Number(
            document.querySelector('[data-name="packaging_rating"] input[type="hidden"]').value
        ),

        improvement_areas: Array.from(
            document.querySelectorAll('input[name="improvement_areas"]:checked')
        ).map(input => input.value),

        suggestion: document.getElementById("suggestion").value.trim()
    };

    try {

        const response = await fetch("/submit-feedback", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(feedbackData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Feedback submission failed.");
        }

        // Redirect only after successful database save
        window.location.href = "/thankyou.html";

    } catch (error) {

        if (formError) {
            formError.textContent =
                "Unable to submit feedback. Please try again.";
            formError.style.display = "block";
            formError.style.background = "#ffe8e8";
            formError.style.color = "#b42318";
            formError.style.borderLeftColor = "#e52b20";
        }

        submitButton.disabled = false;
        submitButton.textContent = "Submit Feedback";

        console.error("Submission error:", error);
    }

});
