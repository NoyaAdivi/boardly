<div>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="docs/readme/banner-en.svg" width="100%" alt="Boardly: A shared task board, live"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/Live_site-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Live site"></a>
  <a href="#how"><img src="https://img.shields.io/badge/How_it_works-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="How it works"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Run_it_yourself-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="Run it yourself"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/boardly/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=B0553F&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/boardly/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/boardly?color=FFE1D8&labelColor=B0553F" alt="Last commit"></a>
  <a href="https://github.com/NoyaAdivi/boardly/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/boardly?color=FFE1D8&labelColor=B0553F" alt="Top language"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=B0553F" alt="MIT"></a>
</p>

<h3 align="center">A shared task board, live 📋</h3>

<p align="center">
  Boardly is a <b>shared Kanban task board</b>.<br>Drag cards between columns, invite friends <b>with a link or a QR code</b>, and every change shows up for everyone <b>live</b>.<br>With owner, editor and viewer roles, and a full history of who did what.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/boardly/"><b>✨ New:</b></a> 📅 Calendar view · ☑️ Subtasks with progress · 🔍 Card search · ⌨️ Move cards from the keyboard</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="app.js"><b>✋ Drag anywhere</b></a><br><sub>mouse, touch and pen</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>⚡ Live</b></a><br><sub>Supabase Realtime</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>🔑 Roles</b></a><br><sub>owner, editor, viewer</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 Installable app</b></a><br><sub>works offline too</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="docs/social/boardly-github-en.png" width="100%" alt="Boardly: A shared task board, live"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="docs/social/screenshot-en.png" width="100%" alt="Boardly screens, in light and dark mode"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-en.svg" width="100%" alt="What is Boardly"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>📋 A Kanban board</b></p>
      <ul>
        <li>Columns you can <a href="app.js"><b>add, rename and reorder</b></a></li>
        <li>Cards with <b>details, color, due date and assignee</b></li>
        <li><b>3 templates</b>: basic, study and trip</li>
        <li>Filter by <b>mine, late and color</b></li>
        <li>Confetti when a card reaches "Done" 🎉</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>✋ Real dragging</b></p>
      <ul>
        <li><a href="app.js"><b>Pointer Events</b></a>: mouse, finger and pen</li>
        <li>A placeholder shows where the card lands</li>
        <li>Auto scroll at the board edges</li>
        <li>You can also <b>pick a column from a list</b>, by keyboard</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>⚡ Together, live</b></p>
      <ul>
        <li>A <a href="app.js"><b>Supabase Realtime</b></a> channel per board</li>
        <li><b>Presence</b>: see who is online</li>
        <li>Late joiners get <b>the newest version</b></li>
        <li><b>BroadcastChannel</b> between tabs, even offline</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🔗 Invite by link</b></p>
      <ul>
        <li>An <a href="app.js"><b>edit</b></a> link or a <b>view only</b> link</li>
        <li>The board is <b>compressed inside the link</b> (deflate)</li>
        <li>WhatsApp, copy and a <b>QR</b> code</li>
        <li>No sign up, pick a name and avatar</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🕓 History and control</b></p>
      <ul>
        <li>A full <a href="app.js"><b>activity log</b></a> with times</li>
        <li><b>Undo</b> for every action</li>
        <li>A <b>most active</b> chart</li>
        <li>Backup and load as <b>JSON</b></li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>♿ Accessible and pastel</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>A draggable accessibility button</b></a> in the site's own soft pastels</li>
        <li><b>Dark mode</b>, Hebrew and English</li>
        <li>Its own <a href="theme.css"><b>pin board design</b></a>: pastel notes with push pins, soft round titles, and a note dragged from "to do" to "done" while teammates pop in. The home page is a soft board: stats are tilted sticky notes and cards hang from a strip of tape.</li>
        <li>A <b>fixed menu</b> that stays in the same place on every page, with plain buttons for language, dark mode, help and FAQ</li>
        <li><a href="faq.js"><b>A searchable FAQ</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-en.svg" width="100%" alt="How it works"></a></p>

</div>

```mermaid
flowchart LR
  N0(["✋ Drag a card"])
  N1(["💾 localStorage"])
  N2(["⚡ Supabase Realtime"])
  N3(["👥 Everyone online"])
  N4(["🕓 Activity log"])
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
  style N0 fill:#FFE1D8,stroke:#B0553F,color:#B0553F
  style N1 fill:#EFEBFD,stroke:#6F63D0,color:#B0553F
  style N2 fill:#DCF5EC,stroke:#2F8F6F,color:#B0553F
  style N3 fill:#FFE1D8,stroke:#B0553F,color:#B0553F
  style N4 fill:#EFEBFD,stroke:#6F63D0,color:#B0553F
```

<div>

<p align="center"><sub>Every change is saved on the device first and sent to everyone with the same board open. On a conflict, the newest version wins. The logic: <a href="app.js">app.js</a> · Settings: <a href="config.js">config.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-en.svg" width="100%" alt="Tech stack"></a></p>

<p align="center">
<a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/HTML5-D4EBFB?style=for-the-badge&logo=html5&logoColor=1B2D5C" alt="HTML5"></a>
<a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/CSS3-D4EBFB?style=for-the-badge&logo=css&logoColor=1B2D5C" alt="CSS3"></a>
<a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/Vanilla_JS-D4EBFB?style=for-the-badge&logo=javascript&logoColor=1B2D5C" alt="Vanilla JS"></a>
<a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/Supabase_Realtime-DCF5EC?style=for-the-badge&logo=supabase&logoColor=22745A" alt="Supabase Realtime"></a>
<a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/Pointer_Events-DCF5EC?style=for-the-badge&logo=googlechrome&logoColor=22745A" alt="Pointer Events"></a>
<a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/PWA-EFEBFD?style=for-the-badge&logo=pwa&logoColor=5A4FC0" alt="PWA"></a>
<a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/GitHub_Pages-FDE8EC?style=for-the-badge&logo=githubpages&logoColor=B2465E" alt="GitHub Pages"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-en.svg" width="100%" alt="Run it yourself"></a></p>

1. Get the code: click **Code** above and then **Download ZIP**, or `git clone https://github.com/NoyaAdivi/boardly.git`
2. In the folder run any static server, for example `npx serve .` or `python -m http.server`
3. Open the address it prints in the browser, and that's it. No build step and no dependencies.

> [!TIP]
> Live sync uses Supabase Realtime (broadcast and presence only, no tables). To use your own Supabase project, replace the two values in [`config.js`](config.js). Leave them empty and Boardly works on one device and between tabs.

</div>

<details>
<summary><b>📂 Project structure</b></summary>

```
boardly/
├── index.html            App shell
├── app.js                Board, dragging, live sync, roles
├── config.js             Supabase URL and anon key
├── styles.css            Shared layout, fixed menu, dark mode
├── app.css               Components of this site
├── theme.css             The site's own design
├── theme.js              The motion of that design
├── core.js               Navigation, sheets, language, toasts
├── noya-kit.js           Draggable accessibility button + dark mode
├── noya-app.js           FAQ, installable app
├── fx.js                 Ripples, sparkles, motion
├── faq.js                The questions and answers
├── sw.js                 Service Worker for offline
├── manifest.webmanifest  Install settings
├── logo.svg              Animated logo
└── docs/                 README graphics
```

</details>

<details>
<summary><b>🙏 Credits</b></summary>

[Supabase JS](https://github.com/supabase/supabase-js) (MIT) · [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) · Fonts [Rubik](https://fonts.google.com/specimen/Rubik) and [Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · Design based on [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-en.svg" width="100%" alt="Built by Noya Adivi"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/Open_Boardly-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Open Boardly"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="More projects"></a>
</p>

</div>
