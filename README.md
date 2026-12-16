# WorldFoodExplorer_Dashboard

# World Food Explorer

A live recipe dashboard built with HTML, CSS and JavaScript for a Web Technology assignment.

## Features
- Live recipe data with a Refresh button
- Search by dish or ingredient, filter by cuisine or category, and sort
- Three clickable charts and summary cards
- Recipe pop-up, random "Surprise me" dish and favourites

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Colours, layout and animation |
| `script.js` | Data loading, filtering and charts |

## How to run
1. Keep all files in the same folder.
2. Open `index.html` in a browser, or use the Live Server extension in VS Code.
3. An internet connection is needed.

## API used
[TheMealDB](https://www.themealdb.com/api.php), with the public test key `1` meant for development and education.

Endpoint: `https://www.themealdb.com/api/json/v1/1/search.php?f={letter}`

It returns JSON with the meals starting with that letter. Main fields used: `idMeal`, `strMeal`, `strArea`, `strCategory`, `strMealThumb`, `strInstructions`, `strYoutube`, `strSource`, `strIngredient1-20` and `strMeasure1-20`.

## How it works
1. `load()` requests the letters a to z, three at a time. `get()` tries each up to three times.
2. `show()` prepares the data, fills the dropdowns and draws the page.
3. `filtered()` applies the search, filters and sorting in the browser.
4. `render()` updates the summary cards, charts and recipe cards.
5. `openMeal()` shows the full recipe.

Favourites and the last loaded recipes are saved in `localStorage` when the browser allows it. The saved recipes are used if the API cannot be reached.

## Libraries
- [Chart.js 4.4.1](https://www.chartjs.org/) for charts
- Google Fonts: Fraunces and Nunito

## Limitations
Counts describe only the recipes loaded, not all world cuisine.
