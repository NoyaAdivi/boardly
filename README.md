<div align="center">

<img src="client/public/logo.svg" width="96" alt="Boardly logo" />

# Boardly

**לוח משימות שיתופי בזמן אמת**

כמה משתמשים גוררים כרטיסים ביחד ורואים את השינויים מיד, עם הרשאות, נוכחות והיסטוריית פעילות.

![React](https://img.shields.io/badge/React-18-9BB7F0?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-B79CE8?logo=typescript&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-F4A6B7?logo=socketdotio&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-8FD3B6?logo=nodedotjs&logoColor=white)

</div>

## ✨ מה יש בפנים

| | יכולת | איך זה עובד |
|---|---|---|
| ⚡ | **סנכרון בזמן אמת** | כל פעולה נשלחת לשרת ב-WebSocket, נבדקת, ומשודרת לכל המחוברים לאותו לוח |
| 🖐️ | **גרירה חלקה** | ‏dnd-kit עם עדכון אופטימי: הכרטיס זז מיד, והשרת מאשר או מחזיר אחורה |
| 👀 | **נוכחות חיה** | רואים מי מחובר, ואיזה כרטיס כל משתמש גורר ברגע זה (מסגרת בצבע שלו) |
| 🔐 | **הרשאות** | שלושה קישורי הזמנה: בעלים, עורכים, צופים. ההרשאה נאכפת בשרת על כל פעולה |
| 🕓 | **היסטוריה** | יומן פעילות של 200 הפעולות האחרונות, עם סינון לפי משתתף |
| ♿ | **נגישות** | כפתור נגישות נגרר, הגדלת טקסט, ניגודיות, עצירת אנימציות, גרירה במקלדת |
| 🌙 | **מצב כהה** | נשמר בין ביקורים ומכבד את הגדרת המערכת |

## 🔐 טבלת הרשאות

| פעולה | בעלים | עורך/ת | צופה |
|---|:---:|:---:|:---:|
| צפייה בזמן אמת | ✅ | ✅ | ✅ |
| הוספה, עריכה, גרירה ומחיקה של כרטיסים | ✅ | ✅ | ❌ |
| הוספה ושינוי שם של עמודות | ✅ | ✅ | ❌ |
| מחיקת עמודות ושינוי שם הלוח | ✅ | ❌ | ❌ |
| שיתוף קישורים | כולם | עורכים וצופים | צופים |

## 🏗️ ארכיטקטורה

```
┌──────────── client (React + TS) ────────────┐        ┌──────── server (Node + TS) ────────┐
│ useBoard hook                                │  WS    │ Socket.IO                          │
│  ├ עדכון אופטימי (moveCard)                  │ ─────► │  ├ אימות קישור והרשאה (handshake)  │
│  ├ action + ack ← החזרה אחורה בשגיאה         │ ◄───── │  ├ applyAction: בדיקה, שינוי, לוג  │
│  └ presence / drag                            │        │  └ שידור board לכל החדר            │
└──────────────────────────────────────────────┘        └──── data/boards.json ──────────────┘
```

- **השרת הוא מקור האמת.** הלקוח שולח פעולות (`card:move`, `column:create` וכו'), לא מצב.
- **כל פעולה עוברת ולידציה:** הרשאה, אורך טקסט, מגבלת כרטיסים ועמודות.
- **שגיאה מחזירה את הלוח** למצב האחרון שהשרת אישר, ומוצגת הודעה.

## 🚀 הרצה מקומית

```bash
npm install
npm run dev
```

האתר עולה בכתובת `http://localhost:5173` והשרת ב-`http://localhost:3001`.
כדי לראות את הזמן האמת בפעולה: יוצרים לוח, לוחצים "שיתוף", ופותחים את קישור העורכים בחלון גלישה בסתר.

## ☁️ העלאה לאוויר

1. **שרת ב-Render:** New → Blueprint → בוחרים את הריפו. הקובץ `render.yaml` מגדיר הכול. אחרי שהאתר עולה, מגדירים `CLIENT_ORIGIN` לכתובת של האתר ב-Vercel.
2. **אתר ב-Vercel:** Root Directory = `client`, ומשתנה סביבה `VITE_SERVER_URL` = כתובת השרת מ-Render.

## 📁 מבנה

```
boardly/
├─ client/            React + Vite + TypeScript
│  └─ src/
│     ├─ useBoard.ts       חיבור, סנכרון ועדכון אופטימי
│     └─ components/       BoardView, ColumnView, CardItem, CardModal,
│                          ShareDialog, ActivityPanel, A11yWidget ...
├─ server/            Express + Socket.IO + TypeScript
│  └─ src/
│     ├─ index.ts          REST + WebSocket
│     └─ store.ts          לוגיקת פעולות, הרשאות ושמירה
└─ render.yaml
```

<div align="center">

נבנה ע״י **נויה עדיבי** 💜

</div>
