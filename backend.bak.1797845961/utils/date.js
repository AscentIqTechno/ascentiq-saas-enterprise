export const addDays = (date, days) => { const d = new Date(date); d.setDate(d.getDate() + days); return d; };
export const addMinutes = (date, mins) => { const d = new Date(date); d.setMinutes(d.getMinutes() + mins); return d; };
export const addHours = (date, h) => addMinutes(date, h * 60);
export const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
export const isPast = (d) => new Date(d) < new Date();
export const isFuture = (d) => new Date(d) > new Date();
