import { useEffect, useState } from 'react';
import { localDate } from './SessionBrowser';

const clock = date => date.toTimeString().slice(0, 5);

export function useSchedule(meeting) {
    const initial = meeting && new Date(meeting.scheduledAt);
    const [date, setDate] = useState(initial ? localDate(initial) : '');
    const [time, setTime] = useState(initial ? clock(initial) : '');
    const [minutes, setMinutes] = useState(meeting?.duration ?? '');
    // Keep the last field edited as the source of truth when the start changes.
    const [endInput, setEndInput] = useState(null);
    const start = new Date(date + 'T' + time);
    const validStart = Boolean(date && time && localDate(start) === date && clock(start) === time);
    let duration = minutes;
    let end;
    if (validStart && endInput) {
        end = new Date(date + 'T' + endInput);
        if (end < start) end.setDate(end.getDate() + 1);
        duration = (end - start) / 60000;
    } else if (validStart && minutes && endInput === null) {
        end = new Date(start.getTime() + Number(minutes) * 60000);
    }
    const valid = validStart && Number.isInteger(Number(duration)) && duration >= 1 && duration <= 120 &&
        end && (endInput === null || clock(end) === endInput);
    const changeDuration = value => {
        setMinutes(value);
        setEndInput(null);
    };
    return {
        date, time, start, setDate, setTime, duration: endInput !== null && !valid ? '' : duration,
        endTime: endInput ?? (end ? clock(end) : ''), setEndInput, changeDuration,
        nextDay: valid && localDate(end) !== date,
        valid, invalidEnd: validStart && endInput && !valid
    };
}

export function ScheduleFields({ schedule }) {
    const field = 'mt-1.5 w-full block border border-slate-300 rounded-xl bg-white px-3 py-2.5 focus:ring-2 focus:ring-primary-500';
    return (
        <fieldset className="space-y-3 text-sm text-slate-700">
            <div className="grid grid-cols-2 gap-3">
                <label className="col-span-2 font-medium">Date
                    <input type="date" name="date" required min={localDate(Date.now())} className={field}
                        value={schedule.date} onChange={e => schedule.setDate(e.target.value)} />
                </label>
                <label className="font-medium">Start time
                    <input type="time" name="time" required className={field}
                        value={schedule.time} onChange={e => schedule.setTime(e.target.value)} />
                </label>
                <label className="font-medium">End time
                    <input type="time" name="endTime" required className={field}
                        value={schedule.endTime} onChange={e => schedule.setEndInput(e.target.value)} />
                </label>
            </div>
            <label className="block font-medium">Duration (minutes)
                <input type="number" name="duration" required min="1" max="120" className={field}
                    value={schedule.duration} onChange={e => schedule.changeDuration(e.target.value)} />
            </label>
            <div className="flex gap-2 flex-wrap">
                {[30, 60, 90, 120].map(n => (
                    <button key={n} type="button" onClick={() => schedule.changeDuration(n)}
                        aria-pressed={Number(schedule.duration) === n}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 aria-pressed:bg-primary-50 aria-pressed:border-primary-400 text-primary-700">
                        {n} min
                    </button>
                ))}
            </div>
            <p aria-live="polite" className={schedule.invalidEnd ? 'text-red-700' : 'text-slate-600'}>
                {schedule.invalidEnd ? 'Choose an end time 1 to 120 minutes after the start.' :
                    schedule.valid ? schedule.duration + ' min total' + (schedule.nextDay ? ' (ends the next day)' : '') :
                    'Enter an end time or choose a duration.'}
            </p>
        </fieldset>
    );
}

export function useSessionClock() {
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const tick = () => setNow(Date.now());
        const timer = setInterval(tick, 1000);
        window.addEventListener('focus', tick);
        return () => {
            clearInterval(timer);
            window.removeEventListener('focus', tick);
        };
    }, []);
    return now;
}

export function countdown(session, now) {
    if (!['scheduled', 'in-progress', 'accepted'].includes(session.status)) return '';
    const start = Date.parse(session.scheduledAt);
    const end = start + Number(session.duration) * 60000;
    if (!Number.isFinite(end) || now >= end) return '';
    const before = now < start;
    const seconds = Math.ceil(((before ? start : end) - now) / 1000);
    const mins = Math.ceil(seconds / 60);
    const amount = seconds < 60 ? seconds + ' sec' :
        mins < 60 ? mins + ' min' :
        mins < 1440 ? Math.floor(mins / 60) + 'h ' + mins % 60 + 'm' :
        Math.floor(mins / 1440) + 'd ' + Math.floor((mins % 1440) / 60) + 'h';
    return before ? 'Starts in ' + amount : amount + ' remaining';
}
