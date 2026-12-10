# JSON-Driven Personal Portfolio

**Author:** Adrian M. Betantos
**Course:** IT 110 – Final Project

## Description
A personal portfolio website where all content (profile, skills, projects, education, contact links) is stored in `data/portfolio.json` and rendered by JavaScript using `fetch()`.

## Technologies
HTML5, CSS3 (Flexbox, Grid, media queries), vanilla JavaScript, JSON, GitHub Pages. No frameworks or libraries.

## Features
- Content loaded from `data/portfolio.json` with `fetch()` and `response.json()`
- Loading message and `try/catch` error message
- Mobile hamburger menu
- Dark / light mode toggle (remembered in the browser)
- Project filter buttons (built automatically from the technologies in the JSON)
- Back-to-top button
- Active navigation link highlighting while scrolling
- Responsive layout for desktop, tablet, and mobile

## Links
- GitHub Repository: https://github.com/adriamontesbetantos/IT110_PORTFOLIO  <!-- replace with your real public repo URL -->
- Live Site (GitHub Pages): https://YOUR-USERNAME.github.io/YOUR-REPO/  <!-- replace with your real live URL -->

## Screenshots
**Desktop**

![Desktop view of the portfolio](images/screenshot-desktop.png)

**Mobile**

![Mobile view of the portfolio](images/screenshot-mobile.png)

## How to add a project
Open `data/portfolio.json`, add another object to the `projects` array (title, description, image, imageAlt, technologies, link), save, and refresh. No HTML or JavaScript changes are needed.
