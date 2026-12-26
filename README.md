# Azad Swailim's portfolio

A pixel-art portfolio website that plays like a small retro game. It is plain HTML, CSS and JavaScript, with no build step and nothing to install.

## Run it

Open `index.html` in a browser. To run it on a local server instead:

```
npx serve
```

## Pages

| Page | What it has |
| --- | --- |
| `index.html` | Home and the level menu |
| `projects.html` | The projects |
| `about.html` | Quest log, skill tree and the talking character |
| `arcade.html` | Links to the games, high scores and achievements |
| `boss.html` | Boss fight: find the unsafe line of code |
| `ride.html` | Bike ride, with new scenery at each stop |
| `shop.html` | Bookstore and backpack |
| `contact.html` | Email, GitHub and LinkedIn |

## Change things

- **A project:** copy a button and its panel in `projects.html`, and give both a new matching id.
- **The character's answers:** edit the list at the top of `js/talk.js`.
- **A boss round:** add to `ROUNDS` in `js/boss.js`.
- **A stop on the ride:** add to `STOPS` and `SCENES` in `js/ride.js`.
- **An achievement:** add to `BADGES` in `js/achievements.js`, then call `unlock('its-id')` where it is earned.
- **Colours:** edit the variables at the top of `style.css`.

The menu and footer are repeated in every page, so change them in all eight.

Scores, coins and achievements are saved in each visitor's own browser.
