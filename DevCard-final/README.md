# DevCard — GitHub Developer Dashboard

DevCard is a responsive web application that lets users explore a public GitHub profile through a simple username search. It displays profile information, public repositories, programming-language distribution, and repository statistics in one dashboard.

## Live Demo

[View DevCard](https://devcard-dashboard.netlify.app/)

## Preview

### Dashboard
![DevCard Dashboard](screenshots/dashboard.png)

### Profile Details
![DevCard Profile Details](screenshots/profile-details.png)

### Dashboard Bottom
![DevCard Dashboard Bottom](screenshots/dashboard-bottom.png)

### Dark Mode
![DevCard Dark Mode](screenshots/dark-view.png)

## Features

- **GitHub profile search:** Search for a public GitHub username.
- **Profile overview:** View the user's avatar, display name, username, bio, location, GitHub profile link, and account join date.
- **Profile statistics:** View public repository, follower, and following counts.
- **Top repositories:** Browse up to five repositories sorted by star count, including each repository's description, primary language, stars, and forks.
- **All repositories:** Open the developer's complete public repository list on GitHub.
- **Programming-language chart:** View the share of public repositories grouped by their primary language.
- **Quick statistics:** View the combined stars and forks across the fetched public repositories and the age of the GitHub account.
- **Light and dark themes:** Switch themes; the selected theme is saved in the browser.
- **Responsive layout:** Designed for desktop, tablet, and mobile screens.
- **Loading and error states:** Provides feedback while searching and when a profile cannot be found or the API is unavailable.

## Built With

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- GitHub REST API
- Google Fonts — DM Sans and Plus Jakarta Sans

## Project Structure

```text
DevCard-final/
    ├── README.md
    ├── index.html
    ├── style.css
    ├── script.js
    └── screenshots/
        ├── dashboard.png
        ├── profile-details.png
        ├── dashboard-bottom.png
        └── dark-view.png
```

## Getting Started

1. Download or clone this project.
2. Keep `index.html`, `style.css`, and `script.js` in the same folder.
3. Open `index.html` in a modern web browser, or run the folder with a local development server such as the VS Code Live Server extension.
4. Enter a public GitHub username (for example, `octocat`) and select **Search**.

No package installation or build step is required.

## How It Works

1. The application sends a request to the GitHub REST API to retrieve the user's public profile.
2. If the profile exists, it retrieves the user's public repositories in pages of up to 100 repositories.
3. JavaScript updates the dashboard with the profile, top repositories, language breakdown, and quick statistics.
4. The theme preference is stored in browser `localStorage`.

## API and Data Notes

DevCard uses the public GitHub REST API and does not require a personal access token for its basic public-profile functionality.

- GitHub API base URL: `https://api.github.com`
- Profile endpoint: `GET /users/{username}`
- Repository endpoint: `GET /users/{username}/repos`

The application is subject to GitHub's unauthenticated API rate limit. If the limit is reached, wait before making more searches.

The programming-language chart represents the proportion of public repositories with each primary language; it does **not** measure lines of code. Total stars and forks are calculated from the public repositories retrieved by the application. Private repositories and private contribution data are not available through this public, unauthenticated view.

## Browser Compatibility

Use a modern browser with JavaScript enabled and an internet connection to access the GitHub API and Google Fonts.

## Future Improvements

- Add optional authenticated GitHub access for higher API limits and additional permitted data.
- Add repository filtering and sorting controls.
- Add more detailed repository and contribution insights.

## Author

**Taniya Dhawan**

GitHub: [Taniya-Dhawan](https://github.com/Taniya-Dhawan)

Project: [DevCard — GitHub Developer Dashboard](https://github.com/Taniya-Dhawan/DevCard)
