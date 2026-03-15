# Apriso Tracker

A desktop app for tracking DevOps tickets and managing local Apriso packages.
Works on **Windows** and **macOS** with no manual configuration required.

---

## First-time Setup

### Prerequisites
- [Node.js 18+](https://nodejs.org) — just install it, no extra config needed

### Install & Run
```bash
# 1. Unzip the project folder
# 2. Open Terminal (Mac) or Command Prompt (Windows) inside the folder

npm install       # installs everything automatically
npm start         # launches the app
```

That's it. The app window opens automatically.

---

## Build a distributable installer

### On macOS → produces a .dmg
```bash
npm run build:mac
```
Output: dist/Apriso Tracker-1.0.0.dmg
Supports both Intel (x64) and Apple Silicon (arm64).

### On Windows → produces a .exe installer
```bash
npm run build:win
```
Output: dist/Apriso Tracker Setup 1.0.0.exe
One-click installer, no admin rights needed, creates Start Menu + Desktop shortcut.

### Build both at once (from macOS only)
```bash
npm run build:all
```

---

## Features
- Ticket management with YouTrack IDs
- Status tracking: Backlog, In Progress, Testing, Deployed
- Package linking: attach local Apriso files, open or locate instantly
- Notes per ticket (Ctrl+S / Cmd+S to save)
- Search and filter by status or YouTrack ID
- Persistent local storage

## Data location
- Windows: %APPDATA%\apriso-tracker\tickets.json
- macOS: ~/Library/Application Support/apriso-tracker/tickets.json
