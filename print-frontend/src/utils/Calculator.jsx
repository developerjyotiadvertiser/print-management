import { useState, useEffect } from "react";
import { FaBackspace } from "react-icons/fa";

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [previous, setPrevious] = useState(null);
  const [operator, setOperator] = useState(null);
  const [newNumber, setNewNumber] = useState(false);

  const calculate = (a, b, op) => {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b === 0 ? "Error" : a / b;
      default:
        return b;
    }
  };

  const format = (num) => {
    if (num === "Error") return num;
    if (!Number.isFinite(num)) return "Error";

    return Number(num.toPrecision(10)).toString();
  };

  const handleNumber = (num) => {
    if (display === "Error" || newNumber) {
      setDisplay(num === "." ? "0." : num);
      setNewNumber(false);
      return;
    }

    if (num === "." && display.includes(".")) return;

    setDisplay((prev) => (prev === "0" && num !== "." ? num : prev + num));
  };

  const handleOperator = (op) => {
    if (display === "Error") return;

    const current = Number(display);

    if (operator && !newNumber) {
      const result = calculate(previous, current, operator);

      if (!Number.isFinite(result)) {
        setDisplay("Error");
        setPrevious(null);
        setOperator(null);
        setNewNumber(true);
        return;
      }

      setDisplay(format(result));
      setPrevious(result);
    } else {
      setPrevious(current);
    }

    setOperator(op);
    setNewNumber(true);
  };

  const handleEqual = () => {
    if (operator === null || previous === null || display === "Error") return;

    const result = calculate(previous, Number(display), operator);

    setDisplay(format(result));
    setPrevious(null);
    setOperator(null);
    setNewNumber(true);
  };

  const clear = () => {
    setDisplay("0");
    setPrevious(null);
    setOperator(null);
    setNewNumber(false);
  };

  const handleDelete = () => {
    if (display === "Error" || newNumber) {
      setDisplay("0");
      setNewNumber(false);
      return;
    }

    setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : "0"));
  };

  const handlePercent = () => {
    if (display === "Error") return;

    setDisplay(format(Number(display) / 100));
    setNewNumber(true);
  };

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't interfere with other input fields
      const tag = e.target.tagName;

      if (
        ["INPUT", "TEXTAREA", "SELECT"].includes(tag) ||
        e.target.isContentEditable
      ) {
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key;

      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        handleNumber(key);
      } else if (key === ".") {
        e.preventDefault();
        handleNumber(".");
      } else if (["+", "-"].includes(key)) {
        e.preventDefault();
        handleOperator(key);
      } else if (key === "*") {
        e.preventDefault();
        handleOperator("×");
      } else if (key === "/") {
        e.preventDefault();
        handleOperator("÷");
      } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        handleEqual();
      } else if (key === "Backspace") {
        e.preventDefault();
        handleDelete();
      } else if (key === "Escape" || key.toLowerCase() === "c") {
        e.preventDefault();
        clear();
      } else if (key === "%") {
        e.preventDefault();
        handlePercent();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [display, previous, operator, newNumber]);

  const buttons = [
    { label: "AC", action: clear, style: "text-red-600 bg-red-50" },
    { label: "DEL", action: handleDelete, style: "text-gray-700 bg-gray-100" },
    { label: "%", action: handlePercent, style: "text-gray-700 bg-gray-100" },
    {
      label: "÷",
      action: () => handleOperator("÷"),
      style: "text-[#ed3237] bg-red-50",
    },

    { label: "7", action: () => handleNumber("7") },
    { label: "8", action: () => handleNumber("8") },
    { label: "9", action: () => handleNumber("9") },
    {
      label: "×",
      action: () => handleOperator("×"),
      style: "text-[#ed3237] bg-red-50",
    },

    { label: "4", action: () => handleNumber("4") },
    { label: "5", action: () => handleNumber("5") },
    { label: "6", action: () => handleNumber("6") },
    {
      label: "-",
      action: () => handleOperator("-"),
      style: "text-[#ed3237] bg-red-50",
    },

    { label: "1", action: () => handleNumber("1") },
    { label: "2", action: () => handleNumber("2") },
    { label: "3", action: () => handleNumber("3") },
    {
      label: "+",
      action: () => handleOperator("+"),
      style: "text-[#ed3237] bg-red-50",
    },

    { label: "0", action: () => handleNumber("0"), span: true },
    { label: ".", action: () => handleNumber(".") },
    { label: "=", action: handleEqual, style: "text-white bg-[#ed3237]" },
  ];

  return (
    <div className="space-y-4 p-4">
      {/* Display */}
      <div className="min-w-0 overflow-hidden rounded-xl bg-gray-900 p-4 text-right">
        <p className="mb-2 truncate text-xs text-gray-400">
          {previous !== null && operator
            ? `${previous} ${operator}`
            : "Calculator"}
        </p>

        <p className="min-h-9 break-all text-[clamp(1.25rem,6vw,1.875rem)] font-bold leading-tight text-white">
          {display}
        </p>
      </div>

      {/* Calculator Buttons */}
      <div className="grid grid-cols-4 gap-2">
        {buttons.map((btn, index) => (
          <button
            key={`${btn.label}-${index}`}
            type="button"
            onClick={btn.action}
            className={`h-12 rounded-xl text-sm font-semibold transition hover:brightness-95 active:scale-95 ${
              btn.span ? "col-span-2" : ""
            } ${btn.style || "bg-gray-100 text-gray-800"}`}
          >
            {btn.label === "DEL" ? (
              <FaBackspace className="mx-auto" />
            ) : (
              btn.label
            )}
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-gray-400">
        Use your keyboard or click the buttons
      </p>
    </div>
  );
}
