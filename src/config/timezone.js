/**
 * 时区配置和时间处理工具
 * 
 * 默认配置为北京时间 (Asia/Shanghai, UTC+8)
 * 可通过环境变量 TIMEZONE 自定义时区
 */

// 默认时区配置
const DEFAULT_TIMEZONE = 'Asia/Shanghai';
const TIMEZONE = process.env.TIMEZONE || DEFAULT_TIMEZONE;

/**
 * 获取当前时区的时间字符串
 * @param {Date} date - 可选的日期对象，默认为当前时间
 * @returns {string} ISO 格式的时间字符串，包含时区信息
 */
function getCurrentTime(date = new Date()) {
    return date.toLocaleString('sv-SE', { 
        timeZone: TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    }).replace(' ', 'T') + getTimezoneOffset();
}

/**
 * 获取当前时区的偏移量字符串
 * @returns {string} 时区偏移量，如 +08:00
 */
function getTimezoneOffset() {
    const now = new Date();
    const offset = -now.getTimezoneOffset();
    const hours = Math.floor(Math.abs(offset) / 60);
    const minutes = Math.abs(offset) % 60;
    const sign = offset >= 0 ? '+' : '-';
    return `${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * 获取北京时间字符串
 * @param {Date} date - 可选的日期对象，默认为当前时间
 * @returns {string} 北京时间的 ISO 格式字符串
 */
function getBeijingTime(date = new Date()) {
    return date.toLocaleString('sv-SE', { 
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    }).replace(' ', 'T') + '+08:00';
}

/**
 * 格式化时间为可读格式
 * @param {string|Date} timestamp - 时间戳或日期对象
 * @returns {string} 格式化的时间字符串
 */
function formatTime(timestamp) {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleString('zh-CN', {
        timeZone: TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

/**
 * 获取相对时间描述
 * @param {string|Date} timestamp - 时间戳或日期对象
 * @returns {string} 相对时间描述，如 "2小时前"
 */
function getRelativeTime(timestamp) {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    const now = new Date();
    const diffMs = now - date;
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return '刚刚';
    if (diffMinutes < 60) return `${diffMinutes}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    
    return formatTime(date);
}

export {
    TIMEZONE,
    getCurrentTime,
    getBeijingTime,
    formatTime,
    getRelativeTime,
    getTimezoneOffset
};