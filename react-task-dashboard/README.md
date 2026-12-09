# TaskFlow — React Task Dashboard

A responsive task management dashboard built with React and Vite. It supports creating, editing, completing, filtering, searching, and deleting tasks. Tasks are saved in browser `localStorage`, so they remain after refresh.

## Features

- Add, edit, complete, and delete tasks
- Filter tasks by All, Active, and Completed
- Search tasks by title or description
- Set task priority and due date
- Dashboard summary cards and completion progress
- Responsive layout for desktop, tablet, and mobile
- Persists tasks in localStorage
- Includes sample tasks on first launch

## Tech stack

- React 18
- JavaScript (ES6+)
- CSS
- Vite
- Lucide icons
- Browser LocalStorage

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

The production-ready site is generated in the `dist/` folder.

## Push to GitHub

Create an empty repository on GitHub, then run these commands from this folder:

```bash
git init
git add .
git commit -m "Initial commit: TaskFlow React dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/react-task-dashboard.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. Do not upload `node_modules` or `.env` files.

## Project structure

```text
react-task-dashboard/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── README.md
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```
