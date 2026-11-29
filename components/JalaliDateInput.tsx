"use client";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";

const pad = (x: number) => String(x).padStart(2, "0");

/**
 * Jalali date picker (no time). `value` / `onChange` use "YYYY-MM-DD" (Gregorian), like <input type="date">,
 * so the API keeps receiving plain ISO dates while the user only ever sees Jalali.
 */
export function JalaliDateInput({
  value, onChange, id, ariaLabel, required, placeholder = "تاریخ را انتخاب کنید",
}: {
  value: string; onChange: (v: string) => void; id?: string; ariaLabel?: string; required?: boolean; placeholder?: string;
}) {
  const current = value ? new DateObject({ date: new Date(`${value}T12:00:00`), calendar: gregorian }).convert(persian, persian_fa) : undefined;
  return (
    <DatePicker
      id={id} value={current} calendar={persian} locale={persian_fa} calendarPosition="bottom-right"
      format="YYYY/MM/DD" editable={false} required={required} placeholder={placeholder}
      inputClass="input !w-full min-w-0" containerClassName="w-full" aria-label={ariaLabel}
      onChange={(date) => {
        if (!date || Array.isArray(date)) { onChange(""); return; }
        const g = (date as DateObject).convert(gregorian);
        onChange(`${g.year}-${pad(g.month.number)}-${pad(g.day)}`);
      }}
    />
  );
}
