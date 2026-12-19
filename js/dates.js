// Date helpers. Dates in the data files are strings that can be as precise as
// you know them: "2025", "2025-08", or "2025-08-18".

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function parseDate(text) {
    if (!text) return null;
    const [year, month, day] = String(text).split("-").map(Number);
    return { year, month: month || null, day: day || null };
}

// A number that sorts in date order (or null when there is no date).
export function dateValue(text) {
    const d = parseDate(text);
    return d ? d.year * 372 + ((d.month || 1) - 1) * 31 + ((d.day || 1) - 1) : null;
}

export function yearOf(text) {
    return parseDate(text)?.year ?? null;
}

// "2025" -> "2025", "2025-08" -> "Aug 2025", "2025-08-18" -> "Aug 18, 2025"
export function formatDate(text) {
    const d = parseDate(text);
    if (!d) return "";
    if (!d.month) return String(d.year);
    if (!d.day) return `${MONTHS[d.month - 1]} ${d.year}`;
    return `${MONTHS[d.month - 1]} ${d.day}, ${d.year}`;
}

// "Aug 2025 – Dec 2026 (expected)" or "Sep 2025 – Present"
export function formatRange(start, end, { expected = false } = {}) {
    const from = formatDate(start);
    if (!end) return from ? `${from} – Present` : "";
    const to = formatDate(end);
    if (from === to) return from;
    return `${from} – ${to}${expected ? " (expected)" : ""}`;
}

// Months are counted inclusively, so Aug 2023 – Jan 2024 is 6 months.
function monthIndex(text) {
    const d = parseDate(text);
    return d ? d.year * 12 + ((d.month || 1) - 1) : null;
}

function todayMonthIndex() {
    const now = new Date();
    return now.getFullYear() * 12 + now.getMonth();
}

export function monthsBetween(start, end) {
    const from = monthIndex(start);
    if (from === null) return 0;
    const to = end ? monthIndex(end) : todayMonthIndex();
    return Math.max(0, to - from + 1);
}

// Total months across several ranges, counting overlapping months only once.
export function totalMonths(ranges) {
    const covered = new Set();
    for (const { start, end } of ranges) {
        const from = monthIndex(start);
        if (from === null) continue;
        const to = end ? monthIndex(end) : todayMonthIndex();
        for (let m = from; m <= to; m++) covered.add(m);
    }
    return covered.size;
}

// 22 months -> "1.8 years"
export function formatYears(months) {
    const years = (months / 12).toFixed(1).replace(".0", "");
    return `${years} ${years === "1" ? "year" : "years"}`;
}

// "2026-12" -> "Fall 2026" (school terms: spring is Jan-May, summer Jun-Jul, fall Aug-Dec)
export function formatTerm(date) {
    const [year, month = 12] = date.split("-").map(Number);
    return `${month >= 8 ? "Fall" : month >= 6 ? "Summer" : "Spring"} ${year}`;
}

export function formatDuration(months) {
    const years = Math.floor(months / 12);
    const rest = months % 12;
    const parts = [];
    if (years) parts.push(`${years} yr${years === 1 ? "" : "s"}`);
    if (rest || !years) parts.push(`${rest} mo${rest === 1 ? "" : "s"}`);
    return parts.join(" ");
}
