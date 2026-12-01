
import { useEffect, useId, useRef, useState } from "react";
import { format, isValid, parse } from "date-fns";
import { DayPicker, getDefaultClassNames } from "@daypicker/react";
import "@daypicker/react/style.css";
import Input from "./Input";
import { BiCalendar } from "react-icons/bi";
import Button from "./Button";

export function DatePicker() {
  const dialogRef = useRef(null);
  const dialogId = useId();
  const headerId = useId();

  const [month, setMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(undefined);
  const [inputValue, setInputValue] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const defaultClassNames = getDefaultClassNames();

  const toggleDialog = () => {
    setIsDialogOpen((prev) => !prev);
  };

  const calendarLabel = `Calendar, ${format(month, "MMMM yyyy")}`;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    document.body.style.overflow = isDialogOpen ? "hidden" : "";

    if (isDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDialogOpen && dialog.open) {
      dialog.close();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isDialogOpen]);

  const handleDayPickerSelect = (date) => {
    if (!date) {
      setInputValue("");
      setSelectedDate(undefined);
    } else {
      setSelectedDate(date);
      setInputValue(format(date, "MM/dd/yyyy"));
    }

    setIsDialogOpen(false);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;

    setInputValue(value);

    const parsedDate = parse(value, "MM/dd/yyyy", new Date());

    if (isValid(parsedDate) && value.length === 10) {
      setSelectedDate(parsedDate);
      setMonth(parsedDate);
    } else {
      setSelectedDate(undefined);
    }
  };

  return (
    <div >
      <div className="flex items-center gap-2">
        <Input
          id="date-input"
          type="text"
          value={inputValue}
          placeholder="MM/dd/yyyy"
          onChange={handleInputChange} />

        <button
          type="button"
          style={{ fontSize: "inherit" }}
          onClick={toggleDialog}
          aria-controls={dialogId}
          aria-haspopup="dialog"
          aria-expanded={isDialogOpen}
          aria-label="Open calendar to choose booking date"
        >
          <BiCalendar />
        </button>
      </div>

      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-modal="true"
        aria-labelledby={headerId}
        onClose={() => setIsDialogOpen(false)}
      >
        <DayPicker
          month={month}
          onMonthChange={setMonth}
          autoFocus
          role="application"
          aria-label={calendarLabel}
          mode="single"
          selected={selectedDate}
          onSelect={handleDayPickerSelect}
          classNames={{
            today: `border-primary`, // Add a border to today's date
            selected: `bg-primary text-white`, // Highlight the selected day
            root: `${defaultClassNames.root} shadow-sm  p-6`, // Add a shadow to the root element
            chevron: `${defaultClassNames.chevron} fill-primary`, // Change the color of the chevron
          }}
        />
        <div className="p-4 text-right">
          <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
        </div>
      </dialog>
    </div>
  );
}
