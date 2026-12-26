window.NOYA_FAQ = {
  title: { he: 'יש שאלה על Boardly? יש תשובה', en: 'Questions about Boardly? Answered' },
  topics: [
    { id: 'start', icon: '📋', he: 'התחלה', en: 'Getting started' },
    { id: 'team', icon: '👥', he: 'עבודה בצוות', en: 'Teamwork' },
    { id: 'data', icon: '🔒', he: 'נתונים ופרטיות', en: 'Data & privacy' }
  ],
  items: [
    { t: 'start', he: ['איך פותחים לוח?', 'לוחצים על "לוח חדש", נותנים שם ובוחרים תבנית: בסיסי, לימודים או טיול. אפשר גם לפתוח "לוח לדוגמה" כדי לראות איך זה נראה.'], en: ['How do I open a board?', 'Tap "New board", give it a name and pick a template: Basic, Study or Trip. You can also open a "Demo board" to see how it looks.'] },
    { t: 'start', he: ['איך מזיזים כרטיס?', 'גוררים אותו בעכבר או באצבע לעמודה אחרת או למקום אחר באותה עמודה. אפשר גם לפתוח את הכרטיס ולבחור עמודה מהרשימה.'], en: ['How do I move a card?', 'Drag it with a mouse or a finger to another column or another spot in the same column. You can also open the card and pick a column from the list.'] },
    { t: 'start', he: ['אפשר לשנות את העמודות?', 'כן. בכפתור ⋯ שליד כל עמודה משנים שם, מזיזים ימינה או שמאלה או מוחקים. הכרטיסים של עמודה שנמחקה עוברים לעמודה הראשונה.'], en: ['Can I change the columns?', 'Yes. The ⋯ button next to a column renames, moves or deletes it. Cards from a deleted column move to the first column.'] },
    { t: 'start', he: ['איך מפרקים כרטיס לצעדים קטנים?', 'פותחים את הכרטיס ומוסיפים "תת משימות". על הכרטיס מופיע פס שמתמלא, וכשהכל מסומן יש קונפטי.'], en: ['How do I split a card into steps?', 'Open the card and add subtasks. A small bar on the card fills up, and there is confetti when everything is ticked.'] },
    { t: 'start', he: ['אפשר לראות את הכרטיסים לפי תאריך?', 'כן. בלשונית "לוח" לוחצים על "לוח שנה" ורואים את כל הכרטיסים לפי תאריך היעד. לחיצה על כרטיס פותחת אותו.'], en: ['Can I see the cards by date?', 'Yes. On the Board tab press "Calendar" to see every card on its due date. Tap a card to open it.'] },
    { t: 'team', he: ['איך מזמינים חברים?', 'בלשונית "צוות" יש קישור לעריכה וקישור לצפייה בלבד. שולחים בוואטסאפ, בהעתקה או בקוד QR. מי שפותח בוחר שם ודמות ומצטרף.'], en: ['How do I invite friends?', 'The Team tab has an edit link and a view only link. Send it on WhatsApp, by copy or as a QR code. Whoever opens it picks a name and avatar and joins.'] },
    { t: 'team', he: ['מה ההבדל בין ההרשאות?', '👑 בעלים יכולים הכל, כולל לשנות הרשאות ולהסיר חברים. ✏️ עריכה מוסיפים, מזיזים ועורכים כרטיסים. 👀 צפייה רואים הכל בזמן אמת, בלי לשנות.'], en: ['What is the difference between roles?', '👑 Owners can do everything, including changing roles and removing members. ✏️ Editors add, move and edit cards. 👀 Viewers see everything live, without changing it.'] },
    { t: 'team', he: ['איך עובד הזמן האמת?', 'כל מי שפתח את אותו לוח מחובר לערוץ Supabase Realtime משותף. כל שינוי נשלח לכולם מיד, ומי שמצטרף מאוחר מקבל את הגרסה הכי חדשה. בין לשוניות באותו מחשב זה עובד גם בלי אינטרנט.'], en: ['How does the live sync work?', 'Everyone with the same board open is connected to a shared Supabase Realtime channel. Every change is sent to everyone at once, and late joiners get the newest version. Between tabs on one computer it works even offline.'] },
    { t: 'team', he: ['טעיתי, אפשר לבטל?', 'כן. כל פעולה מציגה הודעה עם כפתור "ביטול", ובלשונית "פעילות" יש היסטוריה מלאה של מי עשה מה ומתי.'], en: ['I made a mistake, can I undo?', 'Yes. Every action shows a message with an "Undo" button, and the Activity tab has a full history of who did what and when.'] },
    { t: 'data', he: ['איפה הלוחות נשמרים?', 'בדפדפן של כל משתתף. השרת רק מעביר הודעות בין מי שמחובר באותו רגע ולא שומר אותן. כדאי להוריד גיבוי JSON מלשונית "צוות".'], en: ['Where are boards stored?', 'In every member\'s browser. The server only passes messages between people online at that moment and does not store them. You can download a JSON backup from the Team tab.'] }
  ]
};
