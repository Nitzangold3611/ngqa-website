// Languages and fixed interface text. Hebrew is the default (no URL prefix); English and Russian live under /en and /ru.
export const LANGS = ["he", "en", "ru"];
export const LANG_META = {
  he: { dir: "rtl", locale: "he_IL", name: "עברית", short: "עב", prefix: "" },
  en: { dir: "ltr", locale: "en_US", name: "English", short: "EN", prefix: "/en" },
  ru: { dir: "ltr", locale: "ru_RU", name: "Русский", short: "RU", prefix: "/ru" },
};

// Fields that can be translated, per collection. Everything else (prices, dates, images, URLs) is shared by all languages.
export const TRANSLATABLE = {
  courses: ["title", "short_desc", "description", "duration", "session_duration", "mode", "certification_name", "prerequisites", "target_audience", "objectives", "topics", "faq", "seo_title", "seo_description"],
  batches: ["days", "location"],
  posts: ["title", "category", "excerpt", "content"],
  services: ["title", "desc"],
  webservices: ["title", "desc"],
  projects: ["title", "client", "desc", "tags"],
  testimonials: ["author_name", "text", "author_role", "author_company"],
  companies: [],
  faq: ["q", "a"],
  settings: ["hero_title", "hero_sub", "hero_image_alt", "intro_text", "stats", "location", "hours", "channels", "whatsapp_message", "about_lead", "about_html", "about_image_alt", "timeline", "community", "webdev_title", "webdev_sub", "privacy_html", "a11y_name", "a11y_response", "a11y_updated", "accessibility_html"],
};

const MONTHS = {
  he: ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
};
export function longDate(d, lang) {
  if (!d) return "";
  const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  if (lang === "he") return `${day} ב${MONTHS.he[m - 1]} ${y}`;
  return `${day} ${MONTHS[lang][m - 1]} ${y}`;
}

const ru_plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

export const STR = {
  he: {
    siteTitle: "NGQA | בדיקות תוכנה ופיתוח אתרים",
    skip: "דלג לתוכן", home: "NGQA – דף הבית", menu: "תפריט", mainNav: "ניווט ראשי", langNav: "שפה",
    nav: { about: "אודות", courses: "קורסים", schedule: "לוח מחזורים", services: "ייעוץ לארגונים", webdev: "פיתוח אתרים", blog: "בלוג", contact: "צור קשר" },
    ftrText: "ייעוץ, הדרכה וקורסים בבדיקות תוכנה, ופיתוח אתרים ומערכות שנבדקים לעומק.",
    ftrSite: "באתר", ftrContact: "יצירת קשר", ftrFollow: "עקבו אחרינו", itcb: "ITCB – עמותת הבודקים",
    rights: "כל הזכויות שמורות.", privacy: "מדיניות פרטיות", accessibility: "הצהרת נגישות", version: "גרסה", waFloat: "שיחה בוואטסאפ",
    hours: (n) => `${n} שעות`, sessions: (n) => `${n} מפגשים`, sessionsOf: (n, d) => `${n} מפגשים של ${d}`,
    levels: { "מתחיל": "מתחיל", "בינוני": "בינוני", "מתקדם": "מתקדם" },
    certPrep: "הכנה להסמכה", fullPrice: "מחיר מלא", salePrice: "מחיר מבצע",
    seatsClosed: "ההרשמה נסגרה", seatsFull: "המחזור מלא", seatsOne: "נותר מקום אחד", seatsFew: (n) => `נותרו ${n} מקומות`, seatsOpen: (n) => `${n} מקומות פנויים`,
    batchShare: (title, date, when) => `${title}: מחזור חדש נפתח ב-${date}${when ? ", " + when : ""}`,
    minSure: "המחזור יוצא לפועל", minNeeded: (n) => `נדרשים ${n} נרשמים לפתיחת המחזור`,
    share: "שיתוף", until: (d) => `עד ${d}`, register: "להרשמה",
    noBatches: "אין כרגע מחזורים פתוחים. רוצים לשמוע ראשונים על המחזור הבא?", leaveDetails: "השאירו פרטים",
    tm: { all: "לכל ההמלצות", pageTitle: "המלצות", pageSub: "מה אומרים תלמידים ולקוחות על הקורסים, הייעוץ והאתרים.", formTitle: "כתיבת המלצה", formSub: "תודה שהקדשתם לזה רגע. ההמלצה תופיע באתר אחרי שאאשר אותה.", name: "שם מלא", role: "תפקיד וחברה (לא חובה)", text: "ההמלצה", photo: "תמונה שלכם (לא חובה)", photoHint: "JPG, PNG או WebP, עד 4MB. התמונה מוצגת קטנה ועגולה ליד ההמלצה.", consent: "אני מסכים/ה שהשם, ההמלצה והתמונה יפורסמו באתר NGQA", send: "שליחת ההמלצה", empty: "עדיין אין המלצות להצגה." },
    testimonialsTitle: "מה אומרים עלינו", translatedNote: "", clientsTitle: "בין לקוחותיי ושותפיי המקצועיים",
    topics: ["הרשמה לקורס", "הדרכה אישית", "קורס לארגון", "ייעוץ לארגון", "פיתוח אתר או מערכת", "הרצאה או כנס", "שיתוף פעולה", "פנייה כללית"],
    f: { title: "שלחו פנייה", name: "שם מלא", phone: "טלפון", email: "דוא״ל", company: "חברה / ארגון", companyOpt: "חברה / ארגון (לא חובה)", topic: "נושא הפנייה", message: "הודעה", notes: "הערות", send: "שליחת הפנייה", hp: "אתר", consent: "קראתי ואני מאשר/ת את", consentLink: "מדיניות הפרטיות" },
    hero: { courses: "לקורסים", webdev: "לבניית אתר", services: "ייעוץ לארגונים", runLabel: "השירותים של NGQA", checks: ["הכנה להסמכות ISTQB®", "אוטומציה ו-AI בבדיקות", "ייעוץ QA לארגונים", "פיתוח אתרים ומערכות"], passed: (n) => `${n} עברו`, failed: "0 נכשלו" },
    h: {
      introTitle: "ב-NGQA מלווים בודקי תוכנה, ארגונים וסטודנטים בדרך להצלחה", introMore: "עוד על NGQA ועליי",
      topCourses: "קורסים מובילים", allCourses: "לכל הקורסים", upcoming: "המחזורים הקרובים", fullSchedule: "ללוח המלא",
      consulting: "ייעוץ QA לארגונים", allConsulting: "לכל שירותי הייעוץ", webNew: "חדש: פיתוח אתרים ומערכות", webPage: "לעמוד פיתוח האתרים",
      howWeWork: "איך אנחנו עובדים",
      steps: [["אבחון", "שיחת היכרות לזיהוי הפערים, המטרות ונקודות הכניסה הנכונות."], ["תכנון", "תוכנית עבודה מותאמת אישית עם מטרות ברורות, ציוני דרך ולוח זמנים ריאלי."], ["ביצוע", "יישום הפרקטיקות, הדרכות חיות וסימולציות, עם משוב מיידי בכל שלב."], ["מסירה", "כל לקוח יוצא עם כלים, ביטחון ויכולת לפעול עצמאית בשטח."]],
      latestPosts: "מאמרים אחרונים", allPosts: "לכל המאמרים", faq: "שאלות נפוצות", faqMore: ["לא מצאתם תשובה?", "כתבו לנו", "ונחזור אליכם."],
    },
    band: { title: "בואו נדבר", text: "שיחת היכרות ראשונה ללא עלות. ספרו לנו מה אתם צריכים ונחזור אליכם תוך יום עסקים.", aboutText: "שיחת ייעוץ ראשונה ללא עלות. נבחן יחד איך אפשר לעזור לך.", cta: "להשארת פרטים", wa: "וואטסאפ" },
    about: { title: "אודות NGQA", short: "אודות", imgAlt: "ניצן גולדנברג, NGQA", timeline: "תחנות מרכזיות בדרך", community: "פעילות קהילתית" },
    courses: {
      title: "קורסים והדרכות", sub: "הדרכות אישיות וקבוצתיות בבדיקות תוכנה, אוטומציה, AI והכנה להסמכות ISTQB®. במתכונת מקוונת ופרונטלית.", short: "קורסים", desc: "קורסים בבדיקות תוכנה, ISTQB, אוטומציה ו-AI",
      filterLabel: "סינון לפי רמה", all: "הכל", listTitle: "רשימת הקורסים",
      orgTitle: "קורס לארגון שלך", orgText: "הדרכות פנים-ארגוניות לקבוצות של 7 משתתפים ומעלה, בתכנים ובתאריכים שמתאימים לצוות. אנחנו מגיעים אליכם או נפגשים בזום.", orgCta: "להזמנת הדרכה לארגון", toSchedule: "ללוח המחזורים",
    },
    schedule: { title: "לוח מחזורים", sub: "כל המחזורים הפתוחים להרשמה. בחרו מחזור, בדקו כמה מקומות נשארו והירשמו.", desc: "מחזורים פתוחים להרשמה לקורסי NGQA", noDateTitle: "לא מצאתם תאריך שמתאים?", noDateText: "נבנה עבורכם מחזור פרטי בתאריכים שנוחים לכם, לקבוצות של 7 משתתפים ומעלה, או הדרכה אישית אחד על אחד.", orgBatch: "מחזור לארגון", personal: "הדרכה אישית" },
    course: {
      crumbs: "פירורי לחם", batchStarted: (d) => `מחזור שהתחיל ב-${d}`, batchOpens: (d) => `מחזור שנפתח ב-${d}`, batchClosed: "ההרשמה למחזור הזה סגורה",
      waAsk: "שאלה בוואטסאפ", waMsg: (t, d) => `היי, אשמח לפרטים על ${t}${d ? ` (מחזור ${d})` : ""}`,
      about: "על הקורס", audience: "למי הקורס מיועד", objectives: "מה תלמדו", topics: "נושאי הקורס", prereq: "דרישות קדם", facts: "פרטי הקורס",
      fLevel: "רמה", fDuration: "היקף", fSessions: "מפגשים", fMode: "מתכונת", fCert: "הסמכה", fPrice: "מחיר", fLang: "שפת הלימוד",
      upcoming: "מחזורים קרובים", faq: "שאלות על הקורס", regTitle: (t) => `הרשמה: ${t}`, batch: "מחזור", otherBatch: "מחזור אחר / עדכנו אותי על הבא",
      noOpen: "אין כרגע מחזור פתוח לקורס הזה. השאירו פרטים ונעדכן אתכם כשייפתח.", sendReg: "שליחת בקשת הרשמה", afterReg: "אחרי שליחת הבקשה נחזור אליכם לאישור ההרשמה ולפרטי התשלום.",
      batchTitle: (d) => `מחזור ${d}`, batchDesc: (d, when, loc) => `מחזור ב-${d}, ${when}, ${loc}. `,
      langNote: "", langNames: { he: "עברית", en: "אנגלית", ru: "רוסית" },
    },
    services: {
      title: "ייעוץ QA לארגונים", sub: "מבניית אסטרטגיית בדיקות ועד להקמת מחלקת QA מאפס. ליווי צמוד בכל שלב.", desc: "ייעוץ בדיקות תוכנה לארגונים: אסטרטגיה, הקמת מחלקת QA, אוטומציה ו-AI",
      ctaConsult: "לבקשת שיחת ייעוץ", ctaOrg: "קורסים לארגון", areas: "תחומי הייעוץ", process: "איך עובד תהליך הייעוץ",
      steps: [["שיחת היכרות", "הבנת הצרכים, האתגרים והמטרות של הארגון."], ["תוכנית עבודה", "בניית תוכנית ייעוץ מותאמת עם יעדים ברורים."], ["ביצוע הייעוץ", "ליווי שוטף, ישיבות, כלים ומסמכים מקצועיים."], ["תוצרים ומדידה", "מסירת תוצרים, מדידת הצלחה וליווי עד לעצמאות מלאה."]],
      who: "עם מי אנחנו עובדים", whoList: [["חברות הייטק", "סטארטאפים וחברות בוגרות המעוניינות לשפר תהליכי QA."], ["פיננסים ופינטק", "ארגונים הדורשים בדיקות מחמירות בסביבה רגולטורית."], ["תעשייה וביטחון", "חברות עם דרישות איכות ובטיחות גבוהות."]],
      testimonials: "מה אומרים לקוחות הייעוץ", formTitle: "בקשת ייעוץ", formText: "שיחת ייעוץ ראשונה ללא עלות. ספרו לנו על האתגר ונחזור עם הצעה.",
      mini: [["זמן תגובה", "עד 24 שעות"], ["שיחה ראשונה", "ללא עלות"], ["אופן הייעוץ", "Zoom, פרונטלי או טלפון"]],
      role: "תפקיד", company: "חברה", teamSize: "גודל צוות QA", noTeam: "אין צוות QA", area: "תחום הייעוץ", other: "אחר", challenge: "ספרו על האתגר או הצורך", start: "מועד רצוי להתחלה", startPh: "למשל: בחודש הקרוב", send: "שליחת בקשת ייעוץ",
    },
    web: {
      short: "פיתוח אתרים ומערכות", shotAlt: (t) => `צילום מסך: ${t}`, flagship: "פרויקט הדגל", visit: "לצפייה באתר", internal: "מערכת פנימית עם כניסה מאובטחת",
      qa: ["כל הכפתורים, הטפסים והקישורים עובדים", "תצוגה נכונה במחשב, בטאבלט ובנייד", "טעינה מהירה וביצועים טובים", "נגישות וקריאות", "התאמה למנועי חיפוש (SEO)", "אבטחה, גיבויים ו-SSL"],
      ctaQuote: "לבקשת הצעת מחיר", ctaPortfolio: "לתיק העבודות", qaTitle: "לפני שהאתר עולה לאוויר, הוא עובר:", build: "מה אני בונה", portfolio: "תיק עבודות", process: "איך נבנה האתר שלכם",
      steps: [["אפיון", "שיחה על העסק, הקהל והמטרות, ורשימה מסודרת של מה האתר צריך לעשות."], ["עיצוב", "עיצוב שמתאים למותג שלכם, במחשב ובנייד, עם הערות שלכם עד שזה מדויק."], ["פיתוח", "בנייה בטכנולוגיות מודרניות, עם ממשק ניהול לעדכון תכנים לפי הצורך."], ["בדיקות", "בדיקות פונקציונליות, תצוגה, ביצועים ונגישות, כמו שבודק תוכנה יודע לעשות."], ["עלייה לאוויר", "חיבור הדומיין, SSL, אנליטיקס והגשה למנועי החיפוש."], ["ליווי", "עדכונים, שיפורים ותוספות גם אחרי שהאתר באוויר."]],
      testimonials: "מה אומרים לקוחות", faq: "שאלות נפוצות על בניית אתר", formTitle: "ספרו לי על האתר שאתם צריכים", formText: "כמה פרטים על העסק ועל מה שאתם מחפשים, ואחזור אליכם עם רעיונות והצעת מחיר.",
      waMsg: "היי ניצן, אשמח לשמוע על בניית אתר", waCta: "או כתבו לי בוואטסאפ", bizName: "שם העסק", ptype: "סוג הפרויקט",
      ptypes: ["אתר תדמית", "אתר קורסים ולמידה", "מערכת ניהול / דשבורד", "חנות או הזמנות אונליין", "שדרוג אתר קיים", "משהו אחר"],
      current: "יש לכם כבר אתר? (כתובת)", optional: "לא חובה", what: "ספרו בקצרה מה האתר צריך לעשות", send: "שליחת הבקשה",
    },
    blog: { title: "בלוג", sub: "מדריכים, ניתוחים ועדכונים מעולם בדיקות התוכנה, האוטומציה וה-AI.", desc: "מאמרים מקצועיים על בדיקות תוכנה, אוטומציה ו-AI", filterLabel: "סינון לפי נושא", listTitle: "כל המאמרים", nlTitle: "רוצים לקבל מאמרים חדשים למייל?", nlPh: "כתובת דוא״ל", nlBtn: "הרשמה", author: "ניצן גולדנברג", shareLabel: "שיתוף:", more: "עוד מאמרים", langNote: "" },
    contact: { title: "יצירת קשר", sub: "שיחת היכרות ראשונה ללא עלות. נחזור אליכם תוך יום עסקים.", desc: "צרו קשר עם NGQA: קורסים, ייעוץ ופיתוח אתרים", wa: "וואטסאפ וטלפון", email: "דוא״ל", location: "מיקום", hours: "שעות פעילות", channels: "אמצעי תקשורת", waBtn: "פתיחת שיחה בוואטסאפ" },
    a11y: { coord: "רכז הנגישות", name: "שם", phone: "טלפון", email: "דוא״ל", invite: (t) => `נשמח לקבל כל פנייה, הערה או הצעה לשיפור. נשתדל להשיב תוך ${t}.`, defResp: "5 ימי עסקים", updated: (d) => `עודכנה לאחרונה: ${d}`, desc: "הצהרת הנגישות של אתר NGQA: התאמות הנגישות שבוצעו, דרכי שימוש ופרטי רכז הנגישות" },
    nf: { req: "העמוד המבוקש", title: "העמוד לא נמצא", text: "ייתכן שהכתובת השתנתה. אפשר לחזור לדף הבית או לעבור לקורסים.", home: "לדף הבית", courses: "לקורסים" },
  },

  en: {
    siteTitle: "NGQA | Software Testing & Web Development",
    skip: "Skip to content", home: "NGQA – Home", menu: "Menu", mainNav: "Main navigation", langNav: "Language",
    nav: { about: "About", courses: "Courses", schedule: "Schedule", services: "QA Consulting", webdev: "Web Development", blog: "Blog", contact: "Contact" },
    ftrText: "Software testing consulting, training and courses, plus websites and systems that are tested in depth.",
    ftrSite: "On this site", ftrContact: "Contact", ftrFollow: "Follow us", itcb: "ITCB – Israeli Testing Certification Board",
    rights: "All rights reserved.", privacy: "Privacy policy", accessibility: "Accessibility statement", version: "Version", waFloat: "Chat on WhatsApp",
    hours: (n) => `${n} hours`, sessions: (n) => `${n} sessions`, sessionsOf: (n, d) => `${n} sessions of ${d}`,
    levels: { "מתחיל": "Beginner", "בינוני": "Intermediate", "מתקדם": "Advanced" },
    certPrep: "Certification prep", fullPrice: "Full price", salePrice: "Sale price",
    seatsClosed: "Registration closed", seatsFull: "Fully booked", seatsOne: "1 seat left", seatsFew: (n) => `${n} seats left`, seatsOpen: (n) => `${n} seats available`,
    batchShare: (title, date, when) => `${title}: new class starting ${date}${when ? ", " + when : ""}`,
    minSure: "Guaranteed to run", minNeeded: (n) => `Opens once ${n} people register`,
    share: "Share", until: (d) => `until ${d}`, register: "Register",
    noBatches: "There are no open classes right now. Want to be the first to hear about the next one?", leaveDetails: "Leave your details",
    tm: { all: "All testimonials", pageTitle: "Testimonials", pageSub: "What students and clients say about the courses, consulting and websites.", formTitle: "Write a testimonial", formSub: "Thank you for taking a moment. Your testimonial will appear on the site once I approve it.", name: "Full name", role: "Role and company (optional)", text: "Your testimonial", photo: "Your photo (optional)", photoHint: "JPG, PNG or WebP, up to 4MB. It's shown small and round next to your testimonial.", consent: "I agree that my name, testimonial and photo will be published on the NGQA website", send: "Send testimonial", empty: "There are no testimonials to show yet." },
    testimonialsTitle: "What people say", translatedNote: "Translated from Hebrew", clientsTitle: "Clients and professional partners",
    topics: ["Course registration", "Private training", "Course for my organization", "QA consulting", "Website or system development", "Talk or conference", "Partnership", "General inquiry"],
    f: { title: "Send a message", name: "Full name", phone: "Phone", email: "Email", company: "Company / organization", companyOpt: "Company / organization (optional)", topic: "Subject", message: "Message", notes: "Notes", send: "Send message", hp: "Website", consent: "I have read and agree to the", consentLink: "privacy policy" },
    hero: { courses: "Courses", webdev: "Build a website", services: "QA consulting", runLabel: "NGQA services", checks: ["ISTQB® certification prep", "Automation and AI in testing", "QA consulting for organizations", "Website and system development"], passed: (n) => `${n} passed`, failed: "0 failed" },
    h: {
      introTitle: "NGQA guides software testers, organizations and students to success", introMore: "More about NGQA and me",
      topCourses: "Featured courses", allCourses: "All courses", upcoming: "Upcoming classes", fullSchedule: "Full schedule",
      consulting: "QA consulting for organizations", allConsulting: "All consulting services", webNew: "New: website and system development", webPage: "Go to web development",
      howWeWork: "How we work",
      steps: [["Assess", "An introductory conversation to identify gaps, goals and the right starting points."], ["Plan", "A tailored work plan with clear goals, milestones and a realistic timeline."], ["Deliver", "Putting practices to work with live training and simulations, with instant feedback at every step."], ["Hand over", "Every client leaves with the tools, confidence and ability to work independently."]],
      latestPosts: "Latest articles", allPosts: "All articles", faq: "Frequently asked questions", faqMore: ["Didn't find an answer?", "Write to us", "and we'll get back to you."],
    },
    band: { title: "Let's talk", text: "The first introductory call is free. Tell us what you need and we'll get back to you within one business day.", aboutText: "The first consultation is free. Let's see together how we can help.", cta: "Leave your details", wa: "WhatsApp" },
    about: { title: "About NGQA", short: "About", imgAlt: "Nitzan Goldenberg, NGQA", timeline: "Milestones", community: "Community work" },
    courses: {
      title: "Courses and training", sub: "Private and group training in software testing, automation, AI and ISTQB® certification prep. Online and in person.", short: "Courses", desc: "Courses in software testing, ISTQB, automation and AI",
      filterLabel: "Filter by level", all: "All", listTitle: "Course list",
      orgTitle: "A course for your organization", orgText: "In-house training for groups of 7 or more, with content and dates that fit your team. We come to you or meet on Zoom.", orgCta: "Book in-house training", toSchedule: "See the schedule",
    },
    schedule: { title: "Class schedule", sub: "All classes open for registration. Pick a class, check how many seats are left and sign up.", desc: "NGQA classes open for registration", noDateTitle: "Didn't find a date that works?", noDateText: "We'll set up a private class on dates that suit you, for groups of 7 or more, or one-on-one training.", orgBatch: "Class for my organization", personal: "Private training" },
    course: {
      crumbs: "Breadcrumbs", batchStarted: (d) => `Class started ${d}`, batchOpens: (d) => `Class starting ${d}`, batchClosed: "Registration for this class is closed",
      waAsk: "Ask on WhatsApp", waMsg: (t, d) => `Hi, I'd like details about ${t}${d ? ` (class of ${d})` : ""}`,
      about: "About the course", audience: "Who it's for", objectives: "What you'll learn", topics: "Course topics", prereq: "Prerequisites", facts: "Course details",
      fLevel: "Level", fDuration: "Length", fSessions: "Sessions", fMode: "Format", fCert: "Certification", fPrice: "Price", fLang: "Language of instruction",
      upcoming: "Upcoming classes", faq: "Questions about the course", regTitle: (t) => `Register: ${t}`, batch: "Class", otherBatch: "Another class / let me know about the next one",
      noOpen: "There's no open class for this course right now. Leave your details and we'll let you know when one opens.", sendReg: "Send registration request", afterReg: "After you send the request, we'll get back to you to confirm your registration and payment details.",
      batchTitle: (d) => `Class of ${d}`, batchDesc: (d, when, loc) => `Class starting ${d}, ${when}, ${loc}. `,
      langNote: "This course is taught in", langNames: { he: "Hebrew", en: "English", ru: "Russian" },
    },
    services: {
      title: "QA consulting for organizations", sub: "From building a testing strategy to setting up a QA department from scratch. Close support at every stage.", desc: "Software testing consulting for organizations: strategy, setting up a QA department, automation and AI",
      ctaConsult: "Request a consultation", ctaOrg: "Courses for organizations", areas: "Consulting areas", process: "How consulting works",
      steps: [["Introduction", "Understanding the organization's needs, challenges and goals."], ["Work plan", "A tailored consulting plan with clear targets."], ["Consulting", "Ongoing support, meetings, tools and professional documents."], ["Results", "Delivering outcomes, measuring success and support until you're fully independent."]],
      who: "Who we work with", whoList: [["High-tech companies", "Startups and mature companies looking to improve their QA processes."], ["Finance and fintech", "Organizations that need rigorous testing in a regulated environment."], ["Industry and defense", "Companies with high quality and safety requirements."]],
      testimonials: "What consulting clients say", formTitle: "Request a consultation", formText: "The first consultation is free. Tell us about your challenge and we'll come back with a proposal.",
      mini: [["Response time", "Within 24 hours"], ["First call", "Free"], ["Format", "Zoom, in person or phone"]],
      role: "Role", company: "Company", teamSize: "QA team size", noTeam: "No QA team", area: "Consulting area", other: "Other", challenge: "Tell us about the challenge or need", start: "Preferred start date", startPh: "e.g. within the next month", send: "Send consultation request",
    },
    web: {
      short: "Website and system development", shotAlt: (t) => `Screenshot: ${t}`, flagship: "Flagship project", visit: "Visit the site", internal: "Internal system with secure login",
      qa: ["Every button, form and link works", "Displays correctly on desktop, tablet and mobile", "Fast loading and good performance", "Accessibility and readability", "Search engine optimization (SEO)", "Security, backups and SSL"],
      ctaQuote: "Request a quote", ctaPortfolio: "See the portfolio", qaTitle: "Before your site goes live, it's checked for:", build: "What I build", portfolio: "Portfolio", process: "How your site gets built",
      steps: [["Discovery", "A conversation about your business, audience and goals, and a clear list of what the site needs to do."], ["Design", "A design that fits your brand on desktop and mobile, refined with your feedback until it's right."], ["Development", "Built with modern technology, with an admin panel for updating content as needed."], ["Testing", "Functional, display, performance and accessibility testing, the way a software tester does it."], ["Launch", "Connecting your domain, SSL, analytics and submitting to search engines."], ["Support", "Updates, improvements and additions after the site is live."]],
      testimonials: "What clients say", faq: "Questions about building a website", formTitle: "Tell me about the site you need", formText: "A few details about your business and what you're looking for, and I'll get back to you with ideas and a quote.",
      waMsg: "Hi Nitzan, I'd like to hear about building a website", waCta: "Or message me on WhatsApp", bizName: "Business name", ptype: "Project type",
      ptypes: ["Business website", "Course and learning site", "Admin system / dashboard", "Online store or ordering", "Upgrade an existing site", "Something else"],
      current: "Do you already have a site? (address)", optional: "Optional", what: "Briefly describe what the site should do", send: "Send request",
    },
    blog: { title: "Blog", sub: "Guides, analysis and news from the world of software testing, automation and AI.", desc: "Professional articles on software testing, automation and AI", filterLabel: "Filter by topic", listTitle: "All articles", nlTitle: "Want new articles by email?", nlPh: "Email address", nlBtn: "Subscribe", author: "Nitzan Goldenberg", shareLabel: "Share:", more: "More articles", langNote: "Translated from Hebrew" },
    contact: { title: "Contact", sub: "The first introductory call is free. We'll get back to you within one business day.", desc: "Contact NGQA: courses, consulting and web development", wa: "WhatsApp and phone", email: "Email", location: "Location", hours: "Business hours", channels: "Ways to reach us", waBtn: "Start a WhatsApp chat" },
    a11y: { coord: "Accessibility coordinator", name: "Name", phone: "Phone", email: "Email", invite: (t) => `We welcome any inquiry, comment or suggestion for improvement. We aim to respond within ${t}.`, defResp: "5 business days", updated: (d) => `Last updated: ${d}`, desc: "NGQA's accessibility statement: the accessibility adjustments made, how to use the site and the accessibility coordinator's details" },
    nf: { req: "the requested page", title: "Page not found", text: "The address may have changed. You can go back to the home page or browse the courses.", home: "Home page", courses: "Courses" },
  },

  ru: {
    siteTitle: "NGQA | Тестирование ПО и разработка сайтов",
    skip: "Перейти к содержанию", home: "NGQA – главная", menu: "Меню", mainNav: "Главное меню", langNav: "Язык",
    nav: { about: "О нас", courses: "Курсы", schedule: "Расписание", services: "QA-консалтинг", webdev: "Разработка сайтов", blog: "Блог", contact: "Контакты" },
    ftrText: "Консалтинг, обучение и курсы по тестированию ПО, а также сайты и системы, которые тщательно протестированы.",
    ftrSite: "На сайте", ftrContact: "Контакты", ftrFollow: "Мы в соцсетях", itcb: "ITCB – Израильская ассоциация тестировщиков",
    rights: "Все права защищены.", privacy: "Политика конфиденциальности", accessibility: "Заявление о доступности", version: "Версия", waFloat: "Написать в WhatsApp",
    hours: (n) => `${n} ${ru_plural(Number(n), "час", "часа", "часов")}`, sessions: (n) => `${n} ${ru_plural(Number(n), "занятие", "занятия", "занятий")}`, sessionsOf: (n, d) => `${n} ${ru_plural(Number(n), "занятие", "занятия", "занятий")} по ${d}`,
    levels: { "מתחיל": "Начальный", "בינוני": "Средний", "מתקדם": "Продвинутый" },
    certPrep: "Подготовка к сертификации", fullPrice: "Полная цена", salePrice: "Цена по акции",
    seatsClosed: "Регистрация закрыта", seatsFull: "Мест нет", seatsOne: "Осталось 1 место", seatsFew: (n) => `Осталось ${n} ${ru_plural(n, "место", "места", "мест")}`, seatsOpen: (n) => `Свободно ${n} ${ru_plural(n, "место", "места", "мест")}`,
    batchShare: (title, date, when) => `${title}: новая группа стартует ${date}${when ? ", " + when : ""}`,
    minSure: "Группа точно стартует", minNeeded: (n) => `Группа откроется при наборе ${n} ${ru_plural(n, "участника", "участников", "участников")}`,
    share: "Поделиться", until: (d) => `до ${d}`, register: "Записаться",
    noBatches: "Сейчас нет открытых групп. Хотите первыми узнать о следующей?", leaveDetails: "Оставить контакты",
    tm: { all: "Все отзывы", pageTitle: "Отзывы", pageSub: "Что говорят студенты и клиенты о курсах, консалтинге и сайтах.", formTitle: "Написать отзыв", formSub: "Спасибо, что нашли минуту. Отзыв появится на сайте после проверки.", name: "Имя и фамилия", role: "Должность и компания (необязательно)", text: "Ваш отзыв", photo: "Ваше фото (необязательно)", photoHint: "JPG, PNG или WebP, до 4 МБ. Фото показывается маленьким кругом рядом с отзывом.", consent: "Я согласен(на) на публикацию моего имени, отзыва и фото на сайте NGQA", send: "Отправить отзыв", empty: "Отзывов пока нет." },
    testimonialsTitle: "Отзывы", translatedNote: "Перевод с иврита", clientsTitle: "Клиенты и профессиональные партнёры",
    topics: ["Запись на курс", "Индивидуальное обучение", "Курс для организации", "QA-консалтинг", "Разработка сайта или системы", "Лекция или конференция", "Сотрудничество", "Общий вопрос"],
    f: { title: "Отправить сообщение", name: "Имя и фамилия", phone: "Телефон", email: "Эл. почта", company: "Компания / организация", companyOpt: "Компания / организация (необязательно)", topic: "Тема обращения", message: "Сообщение", notes: "Примечания", send: "Отправить", hp: "Сайт", consent: "Я прочитал(а) и принимаю", consentLink: "политику конфиденциальности" },
    hero: { courses: "Курсы", webdev: "Создать сайт", services: "QA-консалтинг", runLabel: "Услуги NGQA", checks: ["Подготовка к сертификации ISTQB®", "Автоматизация и ИИ в тестировании", "QA-консалтинг для организаций", "Разработка сайтов и систем"], passed: (n) => `${n} пройдено`, failed: "0 провалено" },
    h: {
      introTitle: "NGQA сопровождает тестировщиков, организации и студентов на пути к успеху", introMore: "Подробнее о NGQA и обо мне",
      topCourses: "Популярные курсы", allCourses: "Все курсы", upcoming: "Ближайшие группы", fullSchedule: "Полное расписание",
      consulting: "QA-консалтинг для организаций", allConsulting: "Все консалтинговые услуги", webNew: "Новое: разработка сайтов и систем", webPage: "О разработке сайтов",
      howWeWork: "Как мы работаем",
      steps: [["Диагностика", "Вводная беседа, чтобы определить пробелы, цели и правильные точки входа."], ["Планирование", "Индивидуальный план работы с ясными целями, этапами и реалистичными сроками."], ["Реализация", "Внедрение практик, живые занятия и симуляции с мгновенной обратной связью на каждом этапе."], ["Результат", "Каждый клиент уходит с инструментами, уверенностью и умением работать самостоятельно."]],
      latestPosts: "Новые статьи", allPosts: "Все статьи", faq: "Частые вопросы", faqMore: ["Не нашли ответа?", "Напишите нам", "и мы с вами свяжемся."],
    },
    band: { title: "Давайте поговорим", text: "Первая ознакомительная беседа бесплатна. Расскажите, что вам нужно, и мы ответим в течение рабочего дня.", aboutText: "Первая консультация бесплатна. Давайте вместе посмотрим, чем мы можем помочь.", cta: "Оставить контакты", wa: "WhatsApp" },
    about: { title: "О NGQA", short: "О нас", imgAlt: "Ницан Гольденберг, NGQA", timeline: "Основные этапы", community: "Работа в сообществе" },
    courses: {
      title: "Курсы и обучение", sub: "Индивидуальное и групповое обучение тестированию ПО, автоматизации, ИИ и подготовка к сертификации ISTQB®. Онлайн и очно.", short: "Курсы", desc: "Курсы по тестированию ПО, ISTQB, автоматизации и ИИ",
      filterLabel: "Фильтр по уровню", all: "Все", listTitle: "Список курсов",
      orgTitle: "Курс для вашей организации", orgText: "Корпоративное обучение для групп от 7 человек, с содержанием и датами под вашу команду. Мы приедем к вам или встретимся в Zoom.", orgCta: "Заказать корпоративное обучение", toSchedule: "К расписанию",
    },
    schedule: { title: "Расписание групп", sub: "Все группы, открытые для записи. Выберите группу, проверьте, сколько осталось мест, и запишитесь.", desc: "Группы NGQA, открытые для записи", noDateTitle: "Не нашли подходящую дату?", noDateText: "Мы откроем для вас отдельную группу в удобные даты (от 7 человек) или проведём индивидуальное обучение.", orgBatch: "Группа для организации", personal: "Индивидуальное обучение" },
    course: {
      crumbs: "Навигация", batchStarted: (d) => `Группа стартовала ${d}`, batchOpens: (d) => `Группа стартует ${d}`, batchClosed: "Запись в эту группу закрыта",
      waAsk: "Вопрос в WhatsApp", waMsg: (t, d) => `Здравствуйте, хочу узнать подробнее о курсе «${t}»${d ? ` (группа ${d})` : ""}`,
      about: "О курсе", audience: "Для кого этот курс", objectives: "Чему вы научитесь", topics: "Темы курса", prereq: "Требования", facts: "Детали курса",
      fLevel: "Уровень", fDuration: "Объём", fSessions: "Занятия", fMode: "Формат", fCert: "Сертификация", fPrice: "Цена", fLang: "Язык обучения",
      upcoming: "Ближайшие группы", faq: "Вопросы о курсе", regTitle: (t) => `Запись: ${t}`, batch: "Группа", otherBatch: "Другая группа / сообщите о следующей",
      noOpen: "Сейчас нет открытой группы по этому курсу. Оставьте контакты, и мы сообщим, когда она откроется.", sendReg: "Отправить заявку", afterReg: "После отправки заявки мы свяжемся с вами, чтобы подтвердить запись и детали оплаты.",
      batchTitle: (d) => `Группа ${d}`, batchDesc: (d, when, loc) => `Группа стартует ${d}, ${when}, ${loc}. `,
      langNote: "Язык преподавания:", langNames: { he: "иврит", en: "английский", ru: "русский" },
    },
    services: {
      title: "QA-консалтинг для организаций", sub: "От построения стратегии тестирования до создания QA-отдела с нуля. Плотное сопровождение на каждом этапе.", desc: "Консалтинг по тестированию ПО для организаций: стратегия, создание QA-отдела, автоматизация и ИИ",
      ctaConsult: "Запросить консультацию", ctaOrg: "Курсы для организаций", areas: "Направления консалтинга", process: "Как проходит консалтинг",
      steps: [["Знакомство", "Понимание потребностей, задач и целей организации."], ["План работы", "Индивидуальный план консалтинга с ясными целями."], ["Консалтинг", "Постоянное сопровождение, встречи, инструменты и профессиональные документы."], ["Результаты", "Передача результатов, измерение успеха и сопровождение до полной самостоятельности."]],
      who: "С кем мы работаем", whoList: [["Хай-тек компании", "Стартапы и зрелые компании, которые хотят улучшить процессы QA."], ["Финансы и финтех", "Организации, которым нужно строгое тестирование в регулируемой среде."], ["Промышленность и оборона", "Компании с высокими требованиями к качеству и безопасности."]],
      testimonials: "Отзывы клиентов консалтинга", formTitle: "Запрос консультации", formText: "Первая консультация бесплатна. Расскажите о своей задаче, и мы вернёмся с предложением.",
      mini: [["Время ответа", "До 24 часов"], ["Первая беседа", "Бесплатно"], ["Формат", "Zoom, очно или по телефону"]],
      role: "Должность", company: "Компания", teamSize: "Размер QA-команды", noTeam: "Нет QA-команды", area: "Направление", other: "Другое", challenge: "Расскажите о задаче или потребности", start: "Желаемое время начала", startPh: "например: в ближайший месяц", send: "Отправить запрос",
    },
    web: {
      short: "Разработка сайтов и систем", shotAlt: (t) => `Скриншот: ${t}`, flagship: "Флагманский проект", visit: "Открыть сайт", internal: "Внутренняя система с защищённым входом",
      qa: ["Все кнопки, формы и ссылки работают", "Правильное отображение на компьютере, планшете и телефоне", "Быстрая загрузка и хорошая производительность", "Доступность и читаемость", "Оптимизация для поисковых систем (SEO)", "Безопасность, резервные копии и SSL"],
      ctaQuote: "Запросить расчёт стоимости", ctaPortfolio: "Смотреть портфолио", qaTitle: "Перед запуском сайт проходит проверку:", build: "Что я создаю", portfolio: "Портфолио", process: "Как создаётся ваш сайт",
      steps: [["Анализ", "Разговор о вашем бизнесе, аудитории и целях и чёткий список того, что должен делать сайт."], ["Дизайн", "Дизайн в стиле вашего бренда для компьютера и телефона, с вашими правками, пока всё не станет точно."], ["Разработка", "Современные технологии и панель управления для обновления контента."], ["Тестирование", "Проверка функциональности, отображения, производительности и доступности, как это делает тестировщик."], ["Запуск", "Подключение домена, SSL, аналитики и отправка в поисковые системы."], ["Сопровождение", "Обновления, улучшения и доработки после запуска сайта."]],
      testimonials: "Отзывы клиентов", faq: "Вопросы о создании сайта", formTitle: "Расскажите, какой сайт вам нужен", formText: "Несколько слов о вашем бизнесе и о том, что вы ищете, и я вернусь к вам с идеями и расчётом стоимости.",
      waMsg: "Здравствуйте, Ницан! Хочу узнать о создании сайта", waCta: "Или напишите мне в WhatsApp", bizName: "Название бизнеса", ptype: "Тип проекта",
      ptypes: ["Сайт-визитка", "Сайт курсов и обучения", "Система управления / дашборд", "Магазин или онлайн-заказы", "Обновление существующего сайта", "Другое"],
      current: "У вас уже есть сайт? (адрес)", optional: "Необязательно", what: "Коротко опишите, что должен делать сайт", send: "Отправить заявку",
    },
    blog: { title: "Блог", sub: "Руководства, аналитика и новости из мира тестирования ПО, автоматизации и ИИ.", desc: "Профессиональные статьи о тестировании ПО, автоматизации и ИИ", filterLabel: "Фильтр по теме", listTitle: "Все статьи", nlTitle: "Хотите получать новые статьи по почте?", nlPh: "Адрес эл. почты", nlBtn: "Подписаться", author: "Ницан Гольденберг", shareLabel: "Поделиться:", more: "Другие статьи", langNote: "Перевод с иврита" },
    contact: { title: "Контакты", sub: "Первая ознакомительная беседа бесплатна. Мы ответим в течение рабочего дня.", desc: "Свяжитесь с NGQA: курсы, консалтинг и разработка сайтов", wa: "WhatsApp и телефон", email: "Эл. почта", location: "Расположение", hours: "Часы работы", channels: "Способы связи", waBtn: "Написать в WhatsApp" },
    a11y: { coord: "Координатор по доступности", name: "Имя", phone: "Телефон", email: "Эл. почта", invite: (t) => `Мы будем рады любому обращению, замечанию или предложению по улучшению. Постараемся ответить в течение ${t}.`, defResp: "5 рабочих дней", updated: (d) => `Последнее обновление: ${d}`, desc: "Заявление о доступности сайта NGQA: выполненные адаптации, способы использования и контакты координатора по доступности" },
    nf: { req: "запрошенная страница", title: "Страница не найдена", text: "Возможно, адрес изменился. Вернитесь на главную или перейдите к курсам.", home: "На главную", courses: "К курсам" },
  },
};

// Messages returned by the forms API.
export const FORM_ERRORS = {
  he: { bad: "הטופס לא נשלח כראוי. נסו שוב.", email: "כתובת הדוא״ל לא תקינה.", name: "חסר שם מלא.", contact: "צריך טלפון או דוא״ל כדי שנוכל לחזור אליכם.", consent: "יש לאשר את מדיניות הפרטיות.", text: "חסר תוכן ההמלצה (לפחות 10 תווים).", tmConsent: "יש לאשר את פרסום ההמלצה.", photo: "אפשר לצרף רק תמונה מסוג JPG, PNG או WebP עד 4MB." },
  en: { bad: "The form wasn't sent properly. Please try again.", email: "The email address isn't valid.", name: "Please enter your full name.", contact: "Please enter a phone number or email so we can get back to you.", consent: "Please agree to the privacy policy.", text: "Please write your testimonial (at least 10 characters).", tmConsent: "Please agree to publishing your testimonial.", photo: "The photo must be a JPG, PNG or WebP file up to 4MB." },
  ru: { bad: "Форма не отправилась. Попробуйте ещё раз.", email: "Неверный адрес эл. почты.", name: "Укажите имя и фамилию.", contact: "Укажите телефон или эл. почту, чтобы мы могли с вами связаться.", consent: "Необходимо принять политику конфиденциальности.", text: "Напишите отзыв (не менее 10 символов).", tmConsent: "Подтвердите согласие на публикацию отзыва.", photo: "Фото должно быть в формате JPG, PNG или WebP и не больше 4 МБ." },
};

// Content of an item in a given language: translated fields override Hebrew; empty translations fall back to Hebrew.
export function localizeItem(item, lang) {
  if (!item || lang === "he") return item;
  const tr = item.i18n?.[lang];
  if (!tr) return item;
  const out = { ...item };
  for (const [k, v] of Object.entries(tr)) {
    const empty = v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
    if (!empty) out[k] = v;
  }
  return out;
}
// Batches are created often, so their days and location are translated automatically from common Hebrew words
// (an explicit translation saved in the admin still wins).
const AUTO = {
  en: { words: { "ראשון": "Sunday", "שני": "Monday", "שלישי": "Tuesday", "רביעי": "Wednesday", "חמישי": "Thursday", "שישי": "Friday", "שבת": "Saturday", "מקוון": "Online", "אונליין": "Online", "זום": "Zoom", "פרונטלי": "In person", "תל אביב": "Tel Aviv", "ירושלים": "Jerusalem", "חיפה": "Haifa", "באר שבע": "Beersheba", "רמת גן": "Ramat Gan", "הרצליה": "Herzliya", "פתח תקווה": "Petah Tikva", "ראשון לציון": "Rishon LeZion", "ימים": "days", "ערב": "evening", "בוקר": "morning" }, and: "and" },
  ru: { words: { "ראשון": "воскресенье", "שני": "понедельник", "שלישי": "вторник", "רביעי": "среда", "חמישי": "четверг", "שישי": "пятница", "שבת": "суббота", "מקוון": "онлайн", "אונליין": "онлайн", "זום": "Zoom", "פרונטלי": "очно", "תל אביב": "Тель-Авив", "ירושלים": "Иерусалим", "חיפה": "Хайфа", "באר שבע": "Беэр-Шева", "רמת גן": "Рамат-Ган", "הרצליה": "Герцлия", "פתח תקווה": "Петах-Тиква", "ראשון לציון": "Ришон-ле-Цион", "ימים": "дни", "ערב": "вечер", "בוקר": "утро" }, and: "и" },
};
export function autoTranslate(text, lang) {
  const t = AUTO[lang];
  if (!t || !text || !/[\u0590-\u05FF]/.test(text)) return text;
  const keys = Object.keys(t.words).sort((a, b) => b.length - a.length);
  let out = String(text);
  for (const k of keys) out = out.replace(new RegExp(`(^|[\\s/,(])ו?${k}(?=$|[\\s/,)])`, "g"), (m, pre) => pre + (m.slice(pre.length).startsWith("ו") && !k.startsWith("ו") ? t.and + " " : "") + t.words[k]);
  out = out.replace(/(^|\s)ו(?=\s)/g, `$1${t.and}`);
  return /[\u0590-\u05FF]/.test(out) ? text : out.charAt(0).toUpperCase() + out.slice(1);
}
export function localizeData(data, lang) {
  if (lang === "he") return data;
  const out = { settings: localizeItem(data.settings, lang) };
  for (const [k, v] of Object.entries(data)) if (k !== "settings") out[k] = Array.isArray(v) ? v.map((x) => localizeItem(x, lang)) : v;
  out.batches = (out.batches || []).map((b) => ({ ...b, days: autoTranslate(b.days, lang), location: autoTranslate(b.location, lang) }));
  return out;
}
