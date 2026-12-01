function pad(value) {
    return String(value).padStart(2, "0");
}
/** Local ISO timestamp with an explicit offset, matching the legacy data style. */
export function nowIso(date = new Date()) {
    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const abs = Math.abs(offsetMinutes);
    return (`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
        `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
        `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`);
}
export function dayKey(value = new Date()) {
    if (value instanceof Date) {
        return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
    }
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
    return match?.[1] ?? value.slice(0, 10);
}
export function isOlderThan(value, milliseconds) {
    if (!value)
        return true;
    const parsed = Date.parse(value);
    if (!Number.isFinite(parsed))
        return true;
    return Date.now() - parsed > milliseconds;
}
/** Compare display timestamps by instant, with deterministic text fallback for legacy junk. */
export function compareTimestampsDescending(left, right) {
    const leftMs = Date.parse(left);
    const rightMs = Date.parse(right);
    if (Number.isFinite(leftMs) && Number.isFinite(rightMs) && leftMs !== rightMs) {
        return rightMs - leftMs;
    }
    return right.localeCompare(left);
}
/** Compact local-time label with an explicit offset, for prompt anchors. */
export function localTimeLabel(date = new Date()) {
    const datePart = dayKey(date);
    const clock = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const abs = Math.abs(offsetMinutes);
    const offset = `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
    return `${datePart} ${clock} ${offset}`;
}
function localDayNumber(date) {
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}
/** Human relative age in local calendar days; only finite parses produce a label. */
export function relativeTimeLabel(value, now = new Date()) {
    if (!value)
        return "";
    const parsed = Date.parse(value);
    if (!Number.isFinite(parsed))
        return "";
    const diffMinutes = Math.max(0, Math.floor((now.getTime() - parsed) / 60_000));
    if (diffMinutes < 1)
        return "刚刚";
    if (diffMinutes < 60)
        return `${diffMinutes}分钟前`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
        const parsedLocal = new Date(parsed);
        const sameLocalDay = localDayNumber(parsedLocal) === localDayNumber(now);
        const previousLocalDay = localDayNumber(parsedLocal) === localDayNumber(now) - 1;
        if (previousLocalDay && parsedLocal.getHours() >= 18)
            return "昨晚";
        return sameLocalDay ? `今天 ${pad(parsedLocal.getHours())}:${pad(parsedLocal.getMinutes())}` : `${diffHours}小时前`;
    }
    const diffDays = localDayNumber(now) - localDayNumber(new Date(parsed));
    if (diffDays === 1)
        return "昨天";
    if (diffDays === 2)
        return "前天";
    if (diffDays < 7)
        return `${diffDays}天前`;
    if (diffDays < 30)
        return `${Math.floor(diffDays / 7)}周前`;
    if (diffDays < 365)
        return `${Math.floor(diffDays / 30)}个月前`;
    return `${Math.floor(diffDays / 365)}年前`;
}
