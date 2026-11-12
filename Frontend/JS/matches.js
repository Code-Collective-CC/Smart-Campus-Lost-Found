const API_URL = "http://localhost:8080";

const matchesContainer = document.getElementById("matchesContainer");
const matchBanner = document.querySelector(".match-banner");

function getToken() {
    return localStorage.getItem("token");
}

async function apiRequest(endpoint) {
    const token = getToken();

    if (!token) {
        window.location.href = "login.html";
        throw new Error("Please login first.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("email");
        localStorage.removeItem("loggedIn");
        window.location.href = "login.html";
        throw new Error("Session expired. Please login again.");
    }

    if (!response.ok) {
        throw new Error(await response.text() || "API request failed.");
    }

    return response.json();
}

function showMessage(message) {
    matchesContainer.replaceChildren();

    const card = document.createElement("div");
    card.className = "match-card";

    const heading = document.createElement("h3");
    heading.textContent = message;

    card.appendChild(heading);
    matchesContainer.appendChild(card);
}

function updateBanner(item) {
    if (!matchBanner) return;

    const heading = matchBanner.querySelector("h3");
    const description = matchBanner.querySelector("p");
    const badge = matchBanner.querySelector("strong");

    heading.textContent = item.title;
    description.textContent =
        `Your lost item • ${item.category} • ${item.location}`;

    if (badge) badge.textContent = "LOST";
}

function createItemCard(result) {
    const item = result.item;
    const card = document.createElement("div");
    card.className = "match-card";

    const heading = document.createElement("h3");
    heading.textContent = `🔎 ${item.title}`;

    const location = document.createElement("p");
    location.textContent = `📍 ${item.location || "Location not specified"}`;

    const category = document.createElement("p");
    category.textContent = `🏷️ ${item.category || "Other"}`;

    const description = document.createElement("p");
    description.textContent = item.description || "";

    const score = document.createElement("div");
    score.className = "match-score";
    score.textContent = `${result.score}%`;

    const scoreLabel = document.createElement("small");
    scoreLabel.textContent = "Match Score";

    const footer = document.createElement("div");
    footer.className = "item-footer";

    const type = document.createElement("span");
    type.className = "status found";
    type.textContent = "FOUND";

    const status = document.createElement("span");
    status.className = "status open";
    status.textContent = item.status || "OPEN";

    footer.append(type, status);

    card.append(
        heading,
        location,
        category,
        description,
        score,
        scoreLabel,
        footer
    );

    if (item.postedBy && item.postedBy.email) {
        const contact = document.createElement("a");
        contact.className = "btn primary";
        contact.textContent = "Contact Finder";
        contact.href = `mailto:${item.postedBy.email}`;
        card.appendChild(contact);
    }

    return card;
}

async function loadMatches(lostItemId) {
    showMessage("Finding matching items...");

    try {
        const results = await apiRequest(`/api/matches/${lostItemId}`);

        matchesContainer.replaceChildren();

        if (!results || results.length === 0) {
            showMessage("No matching found items yet.");
            return;
        }

        results.forEach(result => {
            matchesContainer.appendChild(createItemCard(result));
        });

    } catch (error) {
        console.error("Matching error:", error);
        showMessage(error.message || "Unable to load matches.");
    }
}

async function initializeMatches() {
    if (!matchesContainer) return;

    showMessage("Loading your lost reports...");

    try {
        const items = await apiRequest("/api/items");

        const lostItems = items.filter(item =>
            item.type === "LOST" && item.status === "OPEN"
        );

        if (lostItems.length === 0) {
            showMessage("You don't have any open lost reports yet.");
            return;
        }

        const bannerContent = matchBanner?.querySelector("div");

        if (!bannerContent) {
            showMessage("Matching page could not be initialized.");
            return;
        }

        const label = document.createElement("label");
        label.textContent = "Select your lost report: ";
        label.htmlFor = "lostItemSelect";

        const select = document.createElement("select");
        select.id = "lostItemSelect";

        lostItems.forEach(item => {
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `${item.title} (#${item.id})`;
            select.appendChild(option);
        });

        const params = new URLSearchParams(window.location.search);
        const requestedId = params.get("lostItemId");

        if (requestedId && lostItems.some(item =>
            String(item.id) === requestedId
        )) {
            select.value = requestedId;
        }

        bannerContent.append(label, select);

        function changeLostItem() {
            const selectedItem = lostItems.find(item =>
                String(item.id) === select.value
            );

            if (selectedItem) {
                updateBanner(selectedItem);
                loadMatches(selectedItem.id);
            }
        }

        select.addEventListener("change", changeLostItem);
        changeLostItem();

    } catch (error) {
        console.error("Unable to initialize matching:", error);
        showMessage(error.message || "Unable to load lost reports.");
    }
}

initializeMatches();
