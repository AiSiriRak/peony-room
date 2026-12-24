export const getTodayStr = () => new Date().toLocaleDateString("en-CA");

export const formatEnglishDate = (dateStr) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-").map(Number);
    const dateObj = new Date(year, month - 1, day);
    return dateObj.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

export const extractReservedDates = (space) => {
    const list = space?.reservations || [];
    return new Set(
        list
            .map((r) => (typeof r === "string" ? r : r.reserveDate))
            .filter(Boolean)
    );
};
