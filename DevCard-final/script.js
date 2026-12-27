
"use strict";

/* =====================================
   1. GET HTML ELEMENTS
===================================== */

const $ = (id) => document.getElementById(id);

const elements = {
    searchForm: $("searchForm"),
    usernameInput: $("usernameInput"),
    searchBtn: $("searchBtn"),
    themeToggle: $("themeToggle"),

    loadingState: $("loadingState"),
    errorState: $("errorState"),
    errorTitle: $("errorTitle"),
    errorMessage: $("errorMessage"),

    dashboard: $("dashboard"),
    welcomeState: $("welcomeState"),

    avatar: $("avatar"),
    profileName: $("profileName"),
    profileUsername: $("profileUsername"),
    profileBio: $("profileBio"),
    profileLocation: $("profileLocation"),
    profileLink: $("profileLink"),
    profileJoined: $("profileJoined"),

    repoCount: $("repoCount"),
    followersCount: $("followersCount"),
    followingCount: $("followingCount"),

    repositoriesList: $("repositoriesList"),
    allReposLink: $("allReposLink"),

    languageChart: $("languageChart"),
    languageLegend: $("languageLegend"),

    aboutText: $("aboutText"),
    developerTags: $("developerTags"),

    totalStars: $("totalStars"),
    totalForks: $("totalForks"),
    githubYears: $("githubYears")
};


/* =====================================
   2. CONSTANTS
===================================== */

const GITHUB_API = "https://api.github.com";
const THEME_KEY = "devcard_theme";

let currentSearchId = 0;

const languageColors = {
    JavaScript: "#E9C65B",
    TypeScript: "#6485D5",
    Python: "#65A889",
    Java: "#DB825D",
    HTML: "#E77D61",
    CSS: "#8B79D8",
    PHP: "#8585C7",
    C: "#6295B9",
    "C++": "#D96C79",
    "C#": "#8A9D70",
    Go: "#69B9C5",
    Rust: "#B98265",
    Ruby: "#C96D7C",
    Swift: "#E58C63",
    Kotlin: "#9C79D8",
    Dart: "#5DADC7",
    Shell: "#8C9D75",
    Vue: "#65A889"
};

const defaultLanguageColor = "#A49BCB";


/* =====================================
   3. HELPER FUNCTIONS
===================================== */

function formatNumber(number) {
    return Number(number || 0).toLocaleString("en-IN");
}


function formatDate(dateString) {
    if (!dateString) return "Not available";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });
}


function getLanguageColor(language) {
    return languageColors[language] || defaultLanguageColor;
}


function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


/* =====================================
   4. THEME TOGGLE
===================================== */

function setTheme(theme) {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark-theme", isDark);

    elements.themeToggle.textContent = isDark ? "☀" : "☾";

    elements.themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
    );

    elements.themeToggle.setAttribute(
        "aria-pressed",
        String(isDark)
    );

    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        console.warn("Theme preference could not be saved.");
    }
}


function initializeTheme() {
    let savedTheme = "light";

    try {
        savedTheme = localStorage.getItem(THEME_KEY) || "light";
    } catch (error) {
        console.warn("Theme preference could not be loaded.");
    }

    setTheme(savedTheme);
}


elements.themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark-theme");

    setTheme(isDark ? "light" : "dark");
});


/* =====================================
   5. LOADING AND ERROR STATES
===================================== */

function showLoading() {
    elements.loadingState.classList.remove("hidden");
    elements.errorState.classList.add("hidden");

    elements.dashboard.classList.add("hidden");
    elements.welcomeState.classList.add("hidden");

    elements.searchBtn.disabled = true;
    elements.searchBtn.textContent = "Searching...";
}


function hideLoading() {
    elements.loadingState.classList.add("hidden");

    elements.searchBtn.disabled = false;
    elements.searchBtn.innerHTML = 'Search <span>→</span>';
}


function showError(title, message) {
    hideLoading();

    elements.dashboard.classList.add("hidden");
    elements.welcomeState.classList.add("hidden");

    elements.errorTitle.textContent = title;
    elements.errorMessage.textContent = message;

    elements.errorState.classList.remove("hidden");
}


/* =====================================
   6. API ERROR HANDLING
===================================== */

function checkApiResponse(response, isProfile = false) {

    if (response.ok) return;

    if (response.status === 404 && isProfile) {
        throw new Error("USER_NOT_FOUND");
    }

    const remainingRequests =
        response.headers.get("X-RateLimit-Remaining");

    if (
        response.status === 429 ||
        (
            response.status === 403 &&
            remainingRequests === "0"
        )
    ) {
        throw new Error("RATE_LIMIT");
    }

    if (response.status === 403) {
        throw new Error("API_FORBIDDEN");
    }

    throw new Error("API_ERROR");
}


/* =====================================
   7. FETCH ALL GITHUB REPOSITORIES
===================================== */

async function fetchAllRepositories(username) {

    let page = 1;
    const allRepositories = [];

    while (true) {

        const reposUrl =
            `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}`;

        const response = await fetch(reposUrl, {
            headers: {
                Accept: "application/vnd.github+json"
            }
        });

        checkApiResponse(response);

        const repositories = await response.json();

        allRepositories.push(...repositories);

        // Stop when there are no more pages.
        if (repositories.length < 100) {
            break;
        }

        page++;
    }

    return allRepositories;
}


/* =====================================
   8. FETCH GITHUB PROFILE AND DATA
===================================== */

async function fetchGitHubData(username) {

    const profileUrl =
        `${GITHUB_API}/users/${encodeURIComponent(username)}`;

    // Validate the username before requesting its repositories.
    const profileResponse = await fetch(profileUrl, {
        headers: {
            Accept: "application/vnd.github+json"
        }
    });

    checkApiResponse(profileResponse, true);

    const profile = await profileResponse.json();

    // Fetch repositories only after GitHub confirms the profile exists.
    const repositories = await fetchAllRepositories(username);

    return {
        profile,
        repositories
    };
}


/* =====================================
   9. SEARCH GITHUB USER
===================================== */

async function searchGitHubUser(username) {

    // Identify the latest search.
    const searchId = ++currentSearchId;

    const cleanUsername = username.trim();

    if (!cleanUsername) {
        showError(
            "Username required",
            "Please enter a GitHub username to continue."
        );
        return;
    }

    showLoading();

    try {

        const data = await fetchGitHubData(cleanUsername);

        // Ignore results from older searches.
        if (searchId !== currentSearchId) return;

        renderProfile(data.profile);
        renderRepositories(data.repositories);
        renderLanguages(data.repositories);
        renderQuickStats(data.profile, data.repositories);

        hideLoading();

        elements.dashboard.classList.remove("hidden");
        elements.welcomeState.classList.add("hidden");
        elements.errorState.classList.add("hidden");

    } catch (error) {

        // Ignore errors from older searches.
        if (searchId !== currentSearchId) return;

        console.error("GitHub API error:", error);

        if (error.message === "USER_NOT_FOUND") {

            showError(
                "Developer not found",
                "We couldn't find that GitHub username. Please check the spelling and try again."
            );

        } else if (error.message === "RATE_LIMIT") {

            showError(
                "GitHub API limit reached",
                "GitHub has temporarily limited requests. Please wait before trying again."
            );

        } else if (error.message === "API_FORBIDDEN") {

            showError(
                "Access restricted",
                "GitHub restricted this request. Please try again later."
            );

        } else if (error.message === "API_ERROR") {

            showError(
                "Unable to fetch data",
                "GitHub returned an unexpected error. Please try again."
            );

        } else {

            showError(
                "Connection problem",
                "Please check your internet connection and try again."
            );

        }
    }
}


/* =====================================
   10. RENDER DEVELOPER PROFILE
===================================== */

function renderProfile(profile) {

    // Avatar
    elements.avatar.src = profile.avatar_url;
    elements.avatar.alt = `${profile.login}'s GitHub avatar`;

    // Name
    elements.profileName.textContent =
        profile.name || profile.login;

    // Username
    elements.profileUsername.textContent =
        `@${profile.login}`;

    elements.profileUsername.href = profile.html_url;

    // Bio
    elements.profileBio.textContent =
        profile.bio || "This developer hasn't added a bio yet.";

    // Location
    elements.profileLocation.textContent =
        profile.location
            ? `⌖ ${profile.location}`
            : "⌖ Location not specified";

    // GitHub profile
    elements.profileLink.href = profile.html_url;

    // Join date
    elements.profileJoined.textContent =
        `◷ Joined ${formatDate(profile.created_at)}`;

    // Profile statistics
    elements.repoCount.textContent =
        formatNumber(profile.public_repos);

    elements.followersCount.textContent =
        formatNumber(profile.followers);

    elements.followingCount.textContent =
        formatNumber(profile.following);

    // About section
    elements.aboutText.textContent =
        profile.bio ||
        `${profile.login} is a GitHub developer with ${profile.public_repos} public repositories. Explore their work and contributions on GitHub.`;

    // Developer tags
    elements.developerTags.replaceChildren();

    const tags = [];

    if (profile.company) {
        tags.push(profile.company);
    }

    if (profile.location) {
        tags.push(profile.location);
    }

    if (profile.blog) {
        tags.push("Personal Website");
    }

    if (profile.hireable) {
        tags.push("Open to opportunities");
    }

    if (!tags.length) {
        tags.push("GitHub Developer");
    }

    tags.forEach(tag => {

        const tagElement = createElement(
            "span",
            "developer-tag",
            tag
        );

        elements.developerTags.appendChild(tagElement);
    });

    // All repositories link
    elements.allReposLink.href =
        `${profile.html_url}?tab=repositories`;
}


/* =====================================
   11. RENDER TOP REPOSITORIES
===================================== */

function renderRepositories(repositories) {

    elements.repositoriesList.replaceChildren();

    // Sort repositories by stars.
    const sortedRepositories = [...repositories]
        .sort((a, b) =>
            b.stargazers_count - a.stargazers_count
        );

    // Show the top five repositories.
    const topRepositories = sortedRepositories.slice(0, 5);

    if (!topRepositories.length) {

        elements.repositoriesList.appendChild(
            createElement(
                "p",
                "repo-description",
                "This developer has no public repositories yet."
            )
        );

        return;
    }

    topRepositories.forEach(repo => {

        const repoCard = createElement("article", "repo-item");

        const top = createElement("div", "repo-top");

        const name = createElement(
            "a",
            "repo-name",
            repo.name
        );

        name.href = repo.html_url;
        name.target = "_blank";
        name.rel = "noopener noreferrer";

        const description = createElement(
            "p",
            "repo-description",
            repo.description || "No description provided."
        );

        const stats = createElement("div", "repo-stats");

        // Programming language
        const language = createElement(
            "span",
            "repo-language"
        );

        const dot = createElement("span", "language-dot");

        dot.style.backgroundColor =
            getLanguageColor(repo.language);

        const languageName = createElement(
            "span",
            "",
            repo.language || "Not specified"
        );

        language.append(dot, languageName);

        // Stars
        const stars = createElement(
            "span",
            "repo-star",
            `★ ${formatNumber(repo.stargazers_count)}`
        );

        // Forks
        const forks = createElement(
            "span",
            "",
            `⑂ ${formatNumber(repo.forks_count)}`
        );

        stats.append(language, stars, forks);

        top.appendChild(name);

        repoCard.append(
            top,
            description,
            stats
        );

        elements.repositoriesList.appendChild(repoCard);
    });
}


/* =====================================
   12. PROGRAMMING LANGUAGE BREAKDOWN
===================================== */

function renderLanguages(repositories) {

    elements.languageChart.replaceChildren();
    elements.languageLegend.replaceChildren();

    const languageCounts = {};

    // Count repositories by primary language.
    repositories.forEach(repo => {

        if (repo.language) {

            languageCounts[repo.language] =
                (languageCounts[repo.language] || 0) + 1;

        }
    });

    const languages = Object.entries(languageCounts)
        .sort((a, b) => b[1] - a[1]);

    const total = languages.reduce(
        (sum, item) => sum + item[1],
        0
    );

    if (!total) {

        elements.languageChart.style.background =
            "var(--primary-light)";

        elements.languageLegend.appendChild(
            createElement(
                "p",
                "repo-description",
                "No programming language information available."
            )
        );

        return;
    }

    // Generate the circular chart.
    let currentAngle = 0;

    const gradientParts = [];

    languages.forEach(([language, count]) => {

        const percentage = (count / total) * 100;

        const startAngle = currentAngle;
        const endAngle = currentAngle + percentage * 3.6;

        const color = getLanguageColor(language);

        gradientParts.push(
            `${color} ${startAngle}deg ${endAngle}deg`
        );

        currentAngle = endAngle;

        // Create legend item.
        const legendItem = createElement(
            "div",
            "legend-item"
        );

        const nameContainer = createElement(
            "div",
            "legend-name"
        );

        const colorDot = createElement(
            "span",
            "legend-color"
        );

        colorDot.style.backgroundColor = color;

        const languageText = createElement(
            "span",
            "",
            language
        );

        const percentageText = createElement(
            "span",
            "legend-percentage",
            `${percentage.toFixed(1)}%`
        );

        nameContainer.append(
            colorDot,
            languageText
        );

        legendItem.append(
            nameContainer,
            percentageText
        );

        elements.languageLegend.appendChild(legendItem);
    });

    elements.languageChart.style.background =
        `conic-gradient(${gradientParts.join(", ")})`;
}


/* =====================================
   13. QUICK STATISTICS
===================================== */

function getGitHubYears(createdAt) {

    const joinedDate = new Date(createdAt);

    if (Number.isNaN(joinedDate.getTime())) {
        return "Not available";
    }

    const currentDate = new Date();

    let years =
        currentDate.getFullYear() - joinedDate.getFullYear();

    const hasHadAnniversary =
        currentDate.getMonth() > joinedDate.getMonth() ||
        (
            currentDate.getMonth() === joinedDate.getMonth() &&
            currentDate.getDate() >= joinedDate.getDate()
        );

    if (!hasHadAnniversary) {
        years--;
    }

    return years < 1 ? "Less than 1 yr" : `${years} yrs`;
}


function renderQuickStats(profile, repositories) {

    const totalStars = repositories.reduce(
        (sum, repo) => sum + repo.stargazers_count,
        0
    );

    const totalForks = repositories.reduce(
        (sum, repo) => sum + repo.forks_count,
        0
    );

    elements.totalStars.textContent =
        formatNumber(totalStars);

    elements.totalForks.textContent =
        formatNumber(totalForks);

    elements.githubYears.textContent =
        getGitHubYears(profile.created_at);
}


/* =====================================
   14. SEARCH FORM EVENT
===================================== */

elements.searchForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const username = elements.usernameInput.value;

    searchGitHubUser(username);

});


/* =====================================
   15. INITIAL STATE
===================================== */

initializeTheme();

elements.dashboard.classList.add("hidden");
elements.errorState.classList.add("hidden");

elements.welcomeState.classList.remove("hidden");
elements.loadingState.classList.add("hidden");
