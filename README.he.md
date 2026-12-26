<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="docs/readme/banner-he.svg" width="100%" alt="Boardly: לוח משימות משותף, בזמן אמת"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="Read in English"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/%D7%9C%D7%90%D7%AA%D7%A8_%D7%94%D7%97%D7%99-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לאתר החי"></a>
  <a href="#how"><img src="https://img.shields.io/badge/%D7%90%D7%99%D7%9A_%D7%96%D7%94_%D7%A2%D7%95%D7%91%D7%93-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="איך זה עובד"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/%D7%9C%D7%94%D7%A8%D7%99%D7%A5_%D7%91%D7%A2%D7%A6%D7%9E%D7%9A-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="להריץ בעצמך"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/boardly/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=B0553F&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/boardly/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/boardly?color=FFE1D8&labelColor=B0553F" alt="עדכון אחרון"></a>
  <a href="https://github.com/NoyaAdivi/boardly/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/boardly?color=FFE1D8&labelColor=B0553F" alt="שפה עיקרית"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=B0553F" alt="MIT"></a>
</p>

<h3 align="center">לוח משימות משותף, בזמן אמת 📋</h3>

<p align="center">
  Boardly הוא <b>לוח משימות שיתופי</b> בסגנון קנבן.<br>גוררים כרטיסים בין עמודות, מזמינים חברים <b>בקישור או בקוד QR</b>, וכל שינוי מופיע אצל כולם <b>בזמן אמת</b>.<br>עם הרשאות של בעלים, עריכה וצפייה, והיסטוריה מלאה של מי עשה מה.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/boardly/"><b>✨ חדש:</b></a> 📅 תצוגת לוח שנה · ☑️ תתי משימות עם התקדמות · 🔍 חיפוש כרטיסים · ⌨️ הזזת כרטיסים מהמקלדת</p>

<table align="center" dir="rtl">
  <tr>
    <td align="center" width="25%"><a href="app.js"><b>✋ גרירה בכל מכשיר</b></a><br><sub>עכבר, מגע ועט</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>⚡ זמן אמת</b></a><br><sub>Supabase Realtime</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>🔑 הרשאות</b></a><br><sub>בעלים, עריכה, צפייה</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 אפליקציה להתקנה</b></a><br><sub>עובדת גם בלי אינטרנט</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="docs/social/boardly-github-he.png" width="100%" alt="Boardly: לוח משימות משותף, בזמן אמת"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="docs/social/screenshot-he.png" width="100%" alt="המסכים של Boardly, במצב בהיר וכהה"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-he.svg" width="100%" alt="מה זה Boardly"></a></p>

<table dir="rtl">
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>📋 לוח קנבן</b></p>
      <ul>
        <li>עמודות שאפשר <a href="app.js"><b>להוסיף, לשנות ולסדר</b></a></li>
        <li>כרטיס עם <b>פירוט, צבע, תאריך יעד ואחראי</b></li>
        <li><b>3 תבניות</b>: בסיסי, לימודים וטיול</li>
        <li>סינון לפי <b>שלי, באיחור וצבע</b></li>
        <li>קונפטי כשכרטיס מגיע ל"הושלם" 🎉</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>✋ גרירה אמיתית</b></p>
      <ul>
        <li><a href="app.js"><b>Pointer Events</b></a>: עכבר, אצבע ועט</li>
        <li>מקום מסומן שמראה איפה הכרטיס ינחת</li>
        <li>גלילה אוטומטית בקצוות הלוח</li>
        <li>אפשר גם <b>לבחור עמודה מהרשימה</b>, במקלדת</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>⚡ ביחד, בזמן אמת</b></p>
      <ul>
        <li>ערוץ <a href="app.js"><b>Supabase Realtime</b></a> לכל לוח</li>
        <li><b>Presence</b>: רואים מי מחובר עכשיו</li>
        <li>מי שמצטרף מאוחר מקבל <b>את הגרסה הכי חדשה</b></li>
        <li><b>BroadcastChannel</b> בין לשוניות, גם בלי אינטרנט</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>🔗 הזמנה בקישור</b></p>
      <ul>
        <li>קישור <a href="app.js"><b>לעריכה</b></a> או <b>לצפייה בלבד</b></li>
        <li>הלוח <b>דחוס בתוך הקישור</b> (deflate)</li>
        <li>וואטסאפ, העתקה וקוד <b>QR</b></li>
        <li>בלי הרשמה, בוחרים שם ודמות</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🕓 היסטוריה ובקרה</b></p>
      <ul>
        <li><a href="app.js"><b>יומן פעילות</b></a> מלא עם זמנים</li>
        <li><b>ביטול</b> לכל פעולה</li>
        <li>גרף של <b>הכי פעילים</b></li>
        <li>גיבוי וטעינה כ־<b>JSON</b></li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>♿ נגיש ופסטלי</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>כפתור נגישות שאפשר להזיז</b></a> בצבעים הפסטליים של האתר</li>
        <li><b>מצב כהה</b>, עברית ואנגלית</li>
        <li><a href="theme.css"><b>עיצוב לוח נעצים</b></a> משלו: פתקים בפסטל עם נעצים, כותרות עגולות ורכות, ופתק שנגרר מ"לעשות" ל"בוצע" בזמן שחברי הצוות מצטרפים. דף הבית הוא לוח רך: המספרים הם פתקים דביקים מוטים, והכרטיסים תלויים על פס של נייר דבק.</li>
        <li><b>תפריט קבוע</b> שנשאר באותו מקום בכל עמוד, עם כפתורים פשוטים לשפה, מצב כהה, עזרה ושאלות נפוצות</li>
        <li><a href="faq.js"><b>שאלות נפוצות עם חיפוש</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-he.svg" width="100%" alt="איך זה עובד"></a></p>

</div>

```mermaid
flowchart RL
  N0(["✋ גרירת כרטיס"])
  N1(["💾 localStorage"])
  N2(["⚡ Supabase Realtime"])
  N3(["👥 כל המחוברים"])
  N4(["🕓 יומן פעילות"])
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

<div dir="rtl">

<p align="center"><sub>כל שינוי נשמר קודם במכשיר ונשלח לכל מי שפתוח על אותו לוח. בהתנגשות, הגרסה האחרונה קובעת. הלוגיקה: <a href="app.js">app.js</a> · ההגדרות: <a href="config.js">config.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-he.svg" width="100%" alt="טכנולוגיות"></a></p>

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
<p align="center"><a href="#contact"><img src="docs/readme/run-he.svg" width="100%" alt="להריץ בעצמך"></a></p>

1. מורידים את הקוד: לוחצים למעלה על **Code** ואז **Download ZIP**, או `git clone https://github.com/NoyaAdivi/boardly.git`
2. בתיקייה מריצים שרת סטטי כלשהו, למשל `npx serve .` או `python -m http.server`
3. פותחים בדפדפן את הכתובת שמופיעה, וזהו. אין שלב בנייה ואין תלויות.

> [!TIP]
> הזמן האמת עובד עם Supabase Realtime (broadcast ו־presence בלבד, בלי טבלאות). כדי להשתמש בפרויקט Supabase משלכם, מחליפים את שני הערכים ב־[`config.js`](config.js). משאירים ריק, ו־Boardly עובד על מכשיר אחד ובין לשוניות.

</div>

<details dir="rtl">
<summary><b>📂 מבנה הפרויקט</b></summary>

```
boardly/
├── index.html            מעטפת האתר
├── app.js                לוח, גרירה, זמן אמת, הרשאות
├── config.js             כתובת Supabase ומפתח anon
├── styles.css            מבנה משותף, תפריט קבוע, מצב כהה
├── app.css               רכיבים של האתר הזה
├── theme.css             העיצוב הייחודי של האתר
├── theme.js              האנימציות של העיצוב
├── core.js               ניווט, חלונות, שפה, הודעות
├── noya-kit.js           כפתור נגישות שאפשר להזיז + מצב כהה
├── noya-app.js           שאלות נפוצות, התקנה כאפליקציה
├── fx.js                 אדוות, נצנצים, תנועה
├── faq.js                השאלות והתשובות
├── sw.js                 Service Worker לעבודה אופליין
├── manifest.webmanifest  הגדרות התקנה
├── logo.svg              לוגו מונפש
└── docs/                 גרפיקה ל־README
```

</details>

<details dir="rtl">
<summary><b>🙏 קרדיטים</b></summary>

[Supabase JS](https://github.com/supabase/supabase-js) (MIT) · [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) · גופנים [Rubik](https://fonts.google.com/specimen/Rubik) ו־[Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · העיצוב מבוסס על [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div dir="rtl">

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-he.svg" width="100%" alt="נבנה על ידי נויה אדיבי"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/boardly/"><img src="https://img.shields.io/badge/%D7%9C%D7%A4%D7%AA%D7%95%D7%97_%D7%90%D7%AA_Boardly-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לפתוח את Boardly"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/%D7%9C%D7%99%D7%A0%D7%A7%D7%93%D7%90%D7%99%D7%9F-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="לינקדאין"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/%D7%A4%D7%95%D7%A8%D7%98%D7%A4%D7%95%D7%9C%D7%99%D7%95-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="פורטפוליו"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/%D7%A2%D7%95%D7%93_%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%D7%99%D7%9D-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="עוד פרויקטים"></a>
</p>

</div>
