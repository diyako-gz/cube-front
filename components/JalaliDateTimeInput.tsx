"use client";
import DatePicker, { DateObject } from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";

const pad = (x: number) => String(x).padStart(2, "0");

/**
 * Jalali date + time picker.
 * `value` / `onChange` use the same "YYYY-MM-DDTHH:mm" (Gregorian, local time) string
 * that a native <input type="datetime-local"> uses, so callers don't need to change
 * how they build the ISO date for the API. The user only ever sees Jalali.
 */
export function JalaliDateTimeInput({
  value,
  onChange,
  id,
  ariaLabel,
  required,
}: {
  value: string;
  onChange: (v: string) => void;
  id?: string;
  ariaLabel?: string;
  required?: boolean;
}) {
  const current = value
    ? new DateObject({ date: new Date(value), calendar: gregorian }).convert(persian, persian_fa)
    : undefined;

  return (
    <DatePicker
      id={id}
      value={current}
      calendar={persian}
      locale={persian_fa}
      calendarPosition="bottom-right"
      format="YYYY/MM/DD  HH:mm"
      plugins={[<TimePicker key="time" hideSeconds />]}
      editable={false}
      required={required}
      placeholder="تاریخ و ساعت را انتخاب کنید"
      inputClass="input !w-full min-w-0"
      containerClassName="w-full"
      aria-label={ariaLabel}
      onChange={(date) => {
        if (!date || Array.isArray(date)) {
          onChange("");
          return;
        }
        const g = (date as DateObject).convert(gregorian);
        onChange(`${g.year}-${pad(g.month.number)}-${pad(g.day)}T${pad(g.hour)}:${pad(g.minute)}`);
      }}
    />
  );
}
