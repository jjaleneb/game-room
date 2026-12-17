# game-room

My portfolio: a small forest cabin where everything you click is a game I made, or part of how I made it.

**Visit it:** https://jjaleneb.github.io/game-room/

![A pixelated log cabin on a floating island at night, with rain falling and a fire lit inside](preview.jpg)

## The games

| Game | What it is | Made with |
| --- | --- | --- |
| [Dead Air](https://github.com/jjaleneb/dead-air) | A horror game about an overnight radio host | Godot, GDScript |
| [Crimson Wood](https://github.com/jjaleneb/crimson-wood) | A 3D action RPG drawn entirely in text characters | C++, raylib |
| [HIVE.exe](https://angie-cote927.itch.io/hiveexe) | A platformer about a crash-landed robot, made with a team | GameMaker |
| [Pourdle](https://github.com/jjaleneb/pourdle) | A daily guessing game for very specific drinks | JavaScript |
| Bloom & Vine | A horror story hidden in a 1999 gardening website | HTML |
| Seven Graves | A psychological horror western, early in development | Godot, Blender |

Short on time? **See my best work** on the front page goes through Dead Air in five stops.

## Things to try

- **Parry the knight.** Open Crimson Wood and press the button. The timing is the same as in the game.
- **Tune the radio.** Six stations are hidden in the static.
- **Open the notes.** My development notes are a map you can fly around, with a search box that takes commands. Type `help` to see them.
- **Compare before and after.** The notes on the ASCII renderer and the VHS shader have a picture you can drag across.
- **Put a model on the stand.** Ten of them come straight from the games.

## Controls

| Input | What it does |
| --- | --- |
| Drag, or swipe sideways on a trackpad | Turn the cabin |
| Scroll | Zoom |
| `1` `2` `3` | Room, Notes, List |
| `/` | Search the notes |
| `←` `→` | Step through my best work |
| `Esc` | Close |

The List view has the same writing without the 3D, and the animations calm down if your device asks for reduced motion.

## How it works

It's plain JavaScript and [Three.js](https://threejs.org), with no build step.

- **The look** is in `retro.js`. The scene is drawn small, with blocky textures, few colors and corners that snap to whole pixels, like an early PlayStation. Dead Air's VHS shader, rewritten for the browser, goes on top.
- **The notes** start as Markdown files. A script turns them and their links into `graph.json`, and the map is built from that.
- **The small stars** on the map are real too: my commits, Pourdle's drinks, and records, models and items from the games.
- **The sound** of the rain, fire and waterfall is made in code. Only the radio plays recordings.

| File | What's in it |
| --- | --- |
| `main.js` | Camera, clicks, labels and panels |
| `room.js`, `places.js`, `lived.js`, `extra.js` | The cabin and what's in it |
| `notes.js`, `core.js`, `dash.js` | The notes map |
| `duel.js` | The parry game |
| `radio.js`, `sound.js` | The radio and everything else you hear |
| `retro.js` | The PS1 and VHS look |

## Run it yourself

Start a small server in this folder, then open http://localhost:8000

```
python3 -m http.server
```

## Credits

- **Radio:** recordings from 1909 to 1922, all in the public domain, and one sponsor spot from Dead Air
- **Fonts:** GothicPixels by LingDongHuang, and VCR OSD Mono

## About me

I'm Jalene Burrell, an informatics student at Arizona State University. I'm looking for internships in game development and software engineering.

[Resume](Jalene_Burrell_Resume.pdf) | [LinkedIn](https://www.linkedin.com/in/jaleneburrell) | [GitHub](https://github.com/jjaleneb)
