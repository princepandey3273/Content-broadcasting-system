function convertToUtcSqlFormat(datetimeLocal) {
    if (!datetimeLocal) return null;
    const date = new Date(datetimeLocal);
    if (isNaN(date.getTime())) return null;
    return date.toISOString().slice(0, 19).replace('T', ' ');
}

module.exports = { convertToUtcSqlFormat };
