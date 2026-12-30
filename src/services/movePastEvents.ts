import { Timestamp, collection, doc, getDocs, orderBy, query, where, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

const DAY = 24 * 60 * 60 * 1000;

const addWeeks = (date: Date, weeks: number) => {
    const moved = new Date(date);
    moved.setDate(moved.getDate() + weeks * 7); // Keeps the time of day when the clocks change
    return moved;
};

// Whole weeks, so every event keeps its weekday. The first one lands at least a week from now.
export const planMove = (dates: Date[], now = new Date()) => {
    const past = dates.filter((date) => date < now).sort((a, b) => a.getTime() - b.getTime());
    if (!past.length) return null;
    const weeks = Math.ceil((now.getTime() + 7 * DAY - past[0].getTime()) / (7 * DAY));
    return { count: past.length, weeks, first: addWeeks(past[0], weeks), last: addWeeks(past[past.length - 1], weeks) };
};

export const movePastEvents = async (weeks: number, now = new Date()) => {
    // Latest first: if this stops halfway, the earliest event still gives the same number of weeks
    const events = await getDocs(query(collection(db, 'events'), where('eventDateTime', '<', Timestamp.fromDate(now)), orderBy('eventDateTime', 'desc')));

    for (const event of events.docs) {
        const eventDateTime = Timestamp.fromDate(addWeeks(event.data().eventDateTime.toDate(), weeks));
        const saved = await getDocs(query(collection(db, 'savedEvents'), where('eventId', '==', event.id)));

        const batch = writeBatch(db);
        batch.update(doc(db, 'events', event.id), { eventDateTime, updatedAt: Timestamp.now() });
        saved.forEach((copy) => batch.update(copy.ref, { 'eventData.eventDateTime': eventDateTime }));
        await batch.commit();
    }
    return events.size;
};
