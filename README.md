# Ping Pong Arcade Game

An interactive 2D Ping Pong web game built using **HTML, CSS, and Vanilla JavaScript**. This project was created through human development with AI pair-programming assistance to optimize physics calculations, multi-key input handling, and audio synthesis.

---

## 📌 Project Overview

The game expands upon the classic Ping Pong concept by introducing two distinct play modes, customizable ball speeds and difficulty levels, personalized rod names, and adjustable winning scores for multiplayer matches.

---

## 🎮 Key Features

### 1. Two Game Modes
- **Mode 1: Synchronous Dual Rods (Solo Rally)**
  - Controls both rods simultaneously using `A` / `D` or `Arrow Keys`.
  - Intended for solo practice and high-score rally streaks.
  - High score is saved in browser `localStorage`.
- **Mode 2: Independent 2-Player (WASD vs Arrow Keys)**
  - Two players control their rods separately on the same keyboard:
    - **Rod 1 (Top Player)**: Controlled using `W`, `A`, `S`, `D` (`A`/`D` to move horizontally, `W`/`S` for vertical positioning).
    - **Rod 2 (Bottom Player)**: Controlled using `Arrow Keys` (`Left`/`Right` to move horizontally, `Up`/`Down` for vertical positioning).
  - Uses a multi-key state tracker (`Set`) so holding keys simultaneously does not cause input lag or key blocking.

### 2. Custom Player Names on Rods
- Enter custom names for Player 1 and Player 2 before starting the game.
- Names are displayed directly on the rods, on the top scoreboard, and on the game-over screen.
- Saved in `localStorage` so names persist between sessions.

### 3. Ball Speed & Difficulty Controls
- **Difficulty Presets**:
  - **Easy**: Ball speed `4`, wider paddles (`220px`), slower pace.
  - **Medium**: Ball speed `7`, standard paddles (`180px`), balanced gameplay.
  - **Hard**: Ball speed `10`, narrower paddles (`150px`), fast reflexes.
  - **Insane**: Ball speed `14`, compact paddles (`120px`), high challenge.
- **Custom Speed Slider**: Adjust ball speed smoothly from `3` to `16` at any time from the setup menu or the pause screen.
- **Rally Acceleration**: Ball speed slightly increases with consecutive hits during a rally (up to +40%) to make volleys more dynamic.

### 4. Customizable Points to Win (> 10)
- Presets: **5 PTS**, **7 PTS**, and **10 PTS**.
- **Custom Option**: Enter any custom target score after 10 (e.g., `11`, `15`, `21`, etc.) for extended multiplayer matches.

### 5. Realistic Bounce Physics
- Angular deflection calculation: the ball bounces at different angles depending on where it strikes the paddle (center = straight, edges = steep angle up to ~56°).

### 6. Sound & Visual Effects
- **Web Audio API**: Built-in sound synthesizer for paddle bounces, wall hits, scoring, and victory fanfares without needing external `.mp3` files.
- **Canvas Particle Sparks**: Particle bursts on paddle impacts and goals.
- **Pause & Resume**: Press `ESC` or click the pause button to adjust speed, restart the match, or return to the main menu.

---

## 🕹️ Controls Guide

| Control | Mode 1 (Synchronous) | Mode 2 (2-Player Duel) |
| :--- | :--- | :--- |
| **Top Rod (P1)** | `A` / `D` or `◄` / `►` | `A` (Left), `D` (Right), `W` (Up), `S` (Down) |
| **Bottom Rod (P2)** | `A` / `D` or `◄` / `►` | `◄` (Left), `►` (Right), `▲` (Up), `▼` (Down) |
| **Serve / Launch Ball** | `SPACE` or `ENTER` (or click screen) | `SPACE` or `ENTER` (or click screen) |
| **Pause Game** | `ESC` (or click `⏸`) | `ESC` (or click `⏸`) |
| **Mute / Unmute Sound** | Click `🔊` | Click `🔊` |

*Touchscreen controls are also available for mobile and tablet devices.*

---

## 💻 How Human & AI Collaboration Was Used

This project was built by combining human software design with AI assistance:
- **Human Authoring**: Game concept, layout, HTML structure, visual styling, feature requirements, UI/UX flow, and integration.
- **AI Assistance**: Implementing the trigonometric angular deflection formula, configuring the Web Audio API sound synthesis, and implementing the `Set`-based multi-key event listener to resolve two-player keyboard conflicts.

---

## 📁 Project Files

```text
Game Ping Pong/
├── index.html       # HTML structure, HUD, setup dialogs, and canvas
├── style.css        # Neon arcade design, layout, and responsive styles
├── script.js        # Game engine, input handling, physics, and audio
└── README.md        # Documentation and project guide
```

---

## 🚀 How to Run the Game

No dependencies or build steps are needed.

1. **Directly in Browser**: Double-click `index.html` or open it with any web browser (Chrome, Edge, Firefox, Safari).
2. **Using a Local Server** (optional):
   ```bash
   # In terminal inside the project folder:
   python -m http.server 8085
   ```
   Then open `http://localhost:8085` in your browser.
