# To do

From the site and Bowline review of 28 Dec 2026.

## Portfolio site

- [ ] **Background figures cross the text**, worst on phones (headline and subtitle). Keep them in the margins or fade them behind text (`src/components/AiBackground.js`).
- [ ] **Captury numbers:** the demo videos are on the home page now. Add a few numbers (speed, input resolution, accuracy) if your employer agrees.
- [x] **Reorder the home page:** intro, things to try, work with video, research, about. Lull, the translator and Bowline now appear twice (Established Work and Try my projects). On phones, Try my projects starts more than four screens down.
- [ ] **Update the résumés** (August 2024). Add Lull, the translator and Bowline. Check whether ball tracking is still "in progress", here and on the Timeline.
- [x] **Tidy the About text** ("Checkout my works", "where i am one", repeated job title).
- [ ] Consider showing CVIP 2023 reviewing and the KaggleX mentorship (only in the 2-page résumé).
- [ ] Python documentation link on the Timeline (`doc.captury.com`) timed out on 28 Dec. Check it.
- [ ] Add Bowline to the GitHub profile README (separate repo).

Search, sharing, analytics and Impressum items are in `growth/PLAN.md` (local, not committed).

## Later: move from react-scripts to Vite

Decided 28 Dec 2026: switch later, not now.

- [ ] **Migrate to Vite.** `react-scripts` is deprecated and holds old packages that `npm audit fix` can't update safely (including the one critical warning left). Until then, don't run `npm start` on shared Wi-Fi.
  - Move `index.html`, replace the config and `npm` scripts.
  - Handle `.js` files that contain JSX, and the SVG import of the translator icon.
  - Keep the output in `build/` so `npm run deploy` and `growth/build.mjs` still work.
  - Check every page afterwards.

## Bowline

- [ ] **Link previews:** add a description, share title and share image to `index.html`.
- [ ] **Maker link:** add "Made by Rohit Kumar", linking to https://rohitdavas.github.io/ (none seen on the dashboard).
- [ ] **First visit:** say in one line what Bowline is and add a "Start here" button. It now opens on "Phase 01" with 12 tabs.
- [ ] **Phone:** most tabs are off-screen to the right. Group them into Practice, Tools and Learn.
- [ ] **Privacy as a selling point:** the tuner says audio stays in the browser. Say it on the front page too.
- [ ] Not reviewed yet: microphone tuning, recording review, ear drills.
