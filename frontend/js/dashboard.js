
document.addEventListener("DOMContentLoaded", () => {
    loadDashboardSummary();
    loadRecentFeedback();
    loadRatingChart();
    loadFoodChart();
    loadSatisfactionAnalysis();
    loadSuggestions();
    loadDateChart();

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async (event) => {
        event.preventDefault();

        try {
            const response = await fetch("/admin/logout", {
                method: "POST"
            });

            if (response.ok) {
                window.location.href = "/admin/login";
            }
        } catch (error) {
            console.error("Logout failed:", error);
        }
    });
}

    // MOBILE SIDEBAR TOGGLE

    // MOBILE SIDEBAR TOGGLE

    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebar = document.querySelector(".sidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (sidebarToggle && sidebar && sidebarOverlay) {

        function openSidebar() {
            sidebar.classList.add("active");
            sidebarOverlay.classList.add("active");
            sidebarToggle.setAttribute("aria-expanded", "true");
            sidebarToggle.innerHTML = "✕";
        }

        function closeSidebar() {
            sidebar.classList.remove("active");
            sidebarOverlay.classList.remove("active");
            sidebarToggle.setAttribute("aria-expanded", "false");
            sidebarToggle.innerHTML = "☰";
        }

        sidebarToggle.addEventListener("click", () => {
            sidebar.classList.contains("active")
                ? closeSidebar()
                : openSidebar();
        });

        sidebarOverlay.addEventListener("click", closeSidebar);

        document.querySelectorAll(".sidebar-nav .nav-link").forEach(link => {
            link.addEventListener("click", closeSidebar);
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeSidebar();
            }
        });
    }

});


// =================================
// LOAD SUMMARY CARDS
// =================================

async function loadDashboardSummary() {

    try {
        const response = await fetch("/admin/summary");

        if (!response.ok) {
            throw new Error("Summary API failed");
        }

        const data = await response.json();

        document.getElementById("totalFeedback").textContent =
            data.total_feedback;

        document.getElementById("averageRating").textContent =
            data.average_rating + " / 5";

        document.getElementById("popularFood").textContent =
            data.popular_food;

        document.getElementById("totalSuggestions").textContent =
            data.total_suggestions;

    } catch (error) {
        console.error("Dashboard summary error:", error);
    }
}


// =================================
// LOAD RECENT FEEDBACK
// =================================

async function loadRecentFeedback() {

    try {
        const response = await fetch("/admin/feedback");

        if (!response.ok) {
            throw new Error("Feedback API failed");
        }

        const data = await response.json();

        const tableBody =
            document.getElementById("feedbackTableBody");

        tableBody.innerHTML = "";

        if (data.feedback.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">No feedback available.</td>
                </tr>
            `;
            return;
        }

        data.feedback.forEach(item => {

            const row = document.createElement("tr");

            const values = [
                item.id,
                item.favorite_food,
                `${item.overall_rating} / 5`,
                `${item.taste_rating} / 5`,
                `${item.quality_rating} / 5`,
                `${item.service_rating} / 5`,
                item.created_at
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Feedback table error:", error);
    }
}
// =================================
// RATING OVERVIEW CHART
// =================================

async function loadRatingChart() {

    try {

        const response = await fetch("/admin/rating-analysis");

        if (!response.ok) {
            throw new Error("Rating API failed");
        }

        const data = await response.json();

        const ratings = data.ratings;

        const ctx = document
            .getElementById("ratingCanvas")
            .getContext("2d");

        new Chart(ctx, {
            type: "bar",

            data: {
                labels: ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"],

                datasets: [{
                    label: "Customer Ratings",
                    data: [
                        ratings["1"],
                        ratings["2"],
                        ratings["3"],
                        ratings["4"],
                        ratings["5"]
                    ],
                    backgroundColor: "#ffc400",
                    borderRadius: 6
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });

    } catch (error) {
        console.error("Rating chart error:", error);
    }
}


// =================================
// FOOD POPULARITY CHART
// =================================

async function loadFoodChart() {

    try {

        const response = await fetch("/admin/food-analysis");

        if (!response.ok) {
            throw new Error("Food analysis API failed");
        }

        const data = await response.json();

        const foods = data.foods;

        const canvas = document.getElementById("foodCanvas");

        if (!canvas) {
            throw new Error("Food chart canvas not found");
        }

        new Chart(canvas, {
            type: "doughnut",

            data: {
                labels: foods.map(item => item.name),

                datasets: [{
                    label: "Food Popularity",
                    data: foods.map(item => item.total),

                    backgroundColor: [
                        "#ffc400",
                        "#e52b20",
                        "#351006",
                        "#e8a23a",
                        "#85613d",
                        "#d9b98c"
                    ],

                    borderWidth: 2,
                    borderColor: "#fff8e6"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });

    } catch (error) {
        console.error("Food chart error:", error);
    }
}

async function loadSatisfactionAnalysis() {

    try {

        const response = await fetch("/admin/satisfaction-analysis");

        if (!response.ok) {
            throw new Error("Satisfaction API failed");
        }

        const data = await response.json();

        const container = document.getElementById("satisfactionList");

        const categories = [
            { name: "Taste", value: data.taste },
            { name: "Quality", value: data.quality },
            { name: "Service", value: data.service },
            { name: "Packaging", value: data.packaging }
        ];

        container.innerHTML = "";

        categories.forEach(category => {

            const percentage = (category.value / 5) * 100;

            const item = document.createElement("div");
            item.className = "satisfaction-item";

            item.innerHTML = `
                <div class="satisfaction-info">
                    <span>${category.name}</span>
                    <strong>${category.value} / 5</strong>
                </div>

                <div class="satisfaction-bar">
                    <div class="satisfaction-progress"
                         style="width: ${percentage}%">
                    </div>
                </div>
            `;

            container.appendChild(item);
        });

    } catch (error) {
        console.error("Satisfaction analysis error:", error);
    }
}

// =================================
// LOAD CUSTOMER SUGGESTIONS
// =================================

async function loadSuggestions() {

    try {

        const response = await fetch("/admin/suggestions");

        if (!response.ok) {
            throw new Error("Suggestions API failed");
        }

        const data = await response.json();

        const container = document.getElementById("suggestionsList");
        const count = document.getElementById("suggestionCount");

        count.textContent = `${data.total_suggestions} Suggestions`;

        container.innerHTML = "";

        if (data.suggestions.length === 0) {
            container.innerHTML = `
                <p class="no-suggestions">
                    No customer suggestions received yet.
                </p>
            `;
            return;
        }

        data.suggestions.forEach(item => {

            const card = document.createElement("div");
            card.className = "suggestion-card";

            const heading = document.createElement("div");
            heading.className = "suggestion-heading";

            const food = document.createElement("h4");
            food.textContent = item.favorite_food;

            const rating = document.createElement("span");
            rating.textContent = `⭐ ${item.overall_rating}/5`;

            heading.append(food, rating);

            const message = document.createElement("p");
            message.className = "suggestion-message";
            message.textContent = item.suggestion;

            const date = document.createElement("span");
            date.className = "suggestion-date";
            date.textContent = new Date(
                item.created_at.replace(" ", "T") + "Z"
            ).toLocaleString();

            card.append(heading, message, date);

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Suggestions loading error:", error);
    }
}

// =================================
// DATE-WISE FEEDBACK CHART
// =================================

async function loadDateChart() {

    try {

        const response = await fetch("/admin/date-analysis");

        if (!response.ok) {
            throw new Error("Date analysis API failed");
        }

        const data = await response.json();

        const dates = data.dates;

        const canvas = document.getElementById("dateChart");

        if (!canvas) {
            throw new Error("Date chart canvas not found");
        }

        new Chart(canvas, {
            type: "line",

            data: {
                labels: dates.map(item => item.date),

                datasets: [{
                    label: "Customer Feedback",
                    data: dates.map(item => item.total),

                    borderColor: "#e52b20",
                    backgroundColor: "rgba(229, 43, 32, 0.12)",
                    fill: true,
                    tension: 0.35,

                    pointRadius: 4,
                    pointBackgroundColor: "#ffc400"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "top"
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });

    } catch (error) {
        console.error("Date chart error:", error);
    }
}
