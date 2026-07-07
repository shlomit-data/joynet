import type { Board, MemoryItem } from "@/lib/types";

export const lifeTags = [
  "ילדות",
  "בית",
  "חופשה",
  "עבודה",
  "לקוחות",
  "עיצוב",
  "אופנה",
  "אמנות",
  "AI",
  "השראה",
  "רעיון לעתיד",
  "לקרוא בהקדם",
  "חשוב",
  "אישי",
  "קניות",
  "מטבח",
  "סלון",
  "ילדים",
  "פרויקט",
  "בריאות",
  "לימודים",
  "טיול",
  "מתנה"
];

export const defaultBoards: Board[] = [
  {
    id: "home",
    name: "בית",
    description: "רעיונות לבית, מטבח, סלון ואווירה.",
    created_at: daysAgo(18),
    updated_at: daysAgo(2)
  },
  {
    id: "childhood",
    name: "ילדות",
    description: "זכרונות, ילדים, תמונות ורגעים לשמור.",
    created_at: daysAgo(17),
    updated_at: daysAgo(4)
  },
  {
    id: "work",
    name: "עבודה",
    description: "לקוחות, רעיונות מקצועיים והשראות לעשייה.",
    created_at: daysAgo(15),
    updated_at: daysAgo(1)
  },
  {
    id: "vacation",
    name: "חופשה",
    description: "יעדים, מלונות, טיולים ומקומות לחזור אליהם.",
    created_at: daysAgo(13),
    updated_at: daysAgo(6)
  },
  {
    id: "design-inspo",
    name: "השראות עיצוב",
    description: "צבעים, קומפוזיציות, טיפוגרפיה ודימויים.",
    created_at: daysAgo(12),
    updated_at: daysAgo(0)
  },
  {
    id: "projects",
    name: "פרויקטים",
    description: "חומרי עבודה ורפרנסים לפרויקטים פעילים.",
    created_at: daysAgo(10),
    updated_at: daysAgo(1)
  },
  {
    id: "ai-tools",
    name: "AI Tools",
    description: "כלי AI, פרומפטים וזרימות עבודה.",
    created_at: daysAgo(8),
    updated_at: daysAgo(1)
  },
  {
    id: "to-read",
    name: "To Read",
    description: "מאמרים, לינקים וטקסטים לקריאה בהמשך.",
    created_at: daysAgo(7),
    updated_at: daysAgo(2)
  },
  {
    id: "shopping",
    name: "Shopping Ideas",
    description: "מתנות, אופנה, פריטים לבית ורשימות קנייה.",
    created_at: daysAgo(5),
    updated_at: daysAgo(0)
  }
];

export const seedItems: MemoryItem[] = [
  {
    id: "seed-muse-dream",
    title: "AI Muse - ורוד, טורקיז ופרחים",
    description: "שפה חזותית נשית-עתידנית עם פורטרט, אור רך, ניצוצות ופרחים דרמטיים.",
    type: "screenshot",
    source_url: "",
    image_url: "/inspiration/muse-dream.png",
    audio_url: "",
    extracted_text: "futuristic feminine portrait magenta cyan flowers sparkle",
    ai_summary: "כיוון עיצובי מרכזי ל-JoyNet: חלומי, אישי, AI, ורוד-טורקיז ומסודר.",
    user_notes: "להשתמש כרפרנס ראשי לדשבורד ולכרטיסים.",
    suggested_tags: ["עיצוב", "אמנות", "AI", "השראה"],
    manual_tags: ["חשוב"],
    category: "השראה",
    importance_level: "high",
    read_soon: true,
    is_favorite: true,
    board_ids: ["design-inspo", "ai-tools"],
    created_at: daysAgo(4),
    uploaded_at: daysAgo(4),
    updated_at: daysAgo(0)
  },
  {
    id: "seed-muse-violet",
    title: "מסגרת סגולה נוצצת",
    description: "קומפוזיציה עשירה עם מגנטה עמוקה, סגול, עלים ותחושה טקסית-דיגיטלית.",
    type: "image",
    source_url: "",
    image_url: "/inspiration/muse-violet.png",
    audio_url: "",
    extracted_text: "violet botanical ai portrait jewel particles",
    ai_summary: "מתאים לאזורים שבהם הארכיון צריך להרגיש אישי, אמנותי ומעט קסום.",
    user_notes: "טוב לכרטיסי השראה או מסכי empty state.",
    suggested_tags: ["עיצוב", "אמנות", "AI", "אישי"],
    manual_tags: ["השראה"],
    category: "עיצוב",
    importance_level: "normal",
    read_soon: false,
    is_favorite: true,
    board_ids: ["design-inspo"],
    created_at: daysAgo(3),
    uploaded_at: daysAgo(3),
    updated_at: daysAgo(2)
  },
  {
    id: "seed-ai-companion",
    title: "שלומית ו-AI",
    description: "דימוי של שותפות אנושית-מלאכותית עם חליפה ורודה, רובוטיקה ורכות.",
    type: "image",
    source_url: "",
    image_url: "/inspiration/ai-companion.jpeg",
    audio_url: "",
    extracted_text: "",
    ai_summary: "רפרנס לדמות המערכת: פרטית, חכמה, נשית, מקצועית וטכנולוגית.",
    user_notes: "להחזיק את JoyNet בין כלי עבודה לבין מרחב אישי.",
    suggested_tags: ["AI", "עבודה", "אישי", "השראה"],
    manual_tags: ["עיצוב"],
    category: "AI",
    importance_level: "high",
    read_soon: false,
    is_favorite: true,
    board_ids: ["ai-tools", "design-inspo"],
    created_at: daysAgo(2),
    uploaded_at: daysAgo(2),
    updated_at: daysAgo(1)
  },
  {
    id: "seed-portfolio-pink",
    title: "פוקסיה כעמוד בית",
    description: "מסך פורטפוליו עם רקע ורוד חזק, עברית גדולה, דימוי AI וטקסט כהה.",
    type: "screenshot",
    source_url: "",
    image_url: "/inspiration/portfolio-pink.png",
    audio_url: "",
    extracted_text: "נעים להכיר שלומית גורן פוקסיה AI",
    ai_summary: "השראה לטון נועז, אישי וישיר במסכים הראשיים.",
    user_notes: "לקחת את האומץ של הצבע, אבל לשמור על קריאות וניקיון.",
    suggested_tags: ["עיצוב", "AI", "אישי", "עבודה"],
    manual_tags: ["השראה"],
    category: "עיצוב",
    importance_level: "high",
    read_soon: true,
    is_favorite: true,
    board_ids: ["design-inspo", "work"],
    created_at: daysAgo(1),
    uploaded_at: daysAgo(1),
    updated_at: daysAgo(1)
  },
  {
    id: "seed-audio",
    title: "קול על חופשה עם הילדים",
    description: "תזכורת קולית קצרה על מקום קטן ליד הים.",
    type: "audio",
    source_url: "",
    image_url: "",
    audio_url: "",
    extracted_text: "",
    ai_summary: "טרנסקריפציה תתווסף בשלב הבא.",
    user_notes: "לחפש מלונות עם בריכה ומרחב לילדים.",
    suggested_tags: ["חופשה", "ילדים", "טיול"],
    manual_tags: [],
    category: "חופשה",
    importance_level: "normal",
    read_soon: false,
    is_favorite: false,
    board_ids: ["vacation", "childhood"],
    created_at: daysAgo(0),
    uploaded_at: daysAgo(0),
    updated_at: daysAgo(0)
  }
];

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}
