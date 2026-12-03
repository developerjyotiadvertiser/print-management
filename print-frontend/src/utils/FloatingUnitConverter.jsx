import { useState } from "react";
import { FaCalculator, FaTimes, FaRulerCombined } from "react-icons/fa";
import { TbArrowsExchange } from "react-icons/tb";

import UnitConverter from "./UnitConverter";
import Calculator from "./Calculator";

export default function FloatingUnitConverter() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("converter");

  return (
    <div className="fixed bottom-24 right-6 z-9999 font-sans">
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          title="Tools"
          aria-label="Open tools"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ed3237] text-white shadow-xl transition-all duration-200 hover:scale-110 hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-200"
        >
          <TbArrowsExchange size={23} />
        </button>
      )}

      {isOpen && (
        <div className="w-[320px] max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#ed3237] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              {/* {activeTab === "converter" ? (
                <FaRulerCombined size={18} />
              ) : (
                <FaCalculator size={18} />
              )} */}

              {/* <div>
                <h3 className="text-sm font-semibold">
                  {activeTab === "converter" ? "Unit Converter" : "Calculator"}
                </h3>
                <p className="text-xs text-red-100">
                  {activeTab === "converter"
                    ? "Inches & Feet"
                    : "Quick calculations"}
                </p>
              </div> */}
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close tools"
              className="rounded-lg p-2 transition hover:bg-white/20"
            >
              <FaTimes size={16} />
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-gray-200">
            <button
              type="button"
              onClick={() => setActiveTab("converter")}
              className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold transition ${
                activeTab === "converter"
                  ? "border-b-2 border-[#ed3237] bg-red-50 text-[#ed3237]"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <FaRulerCombined size={14} />
              Unit Converter
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("calculator")}
              className={`flex items-center justify-center gap-2 py-3 text-sm font-semibold transition ${
                activeTab === "calculator"
                  ? "border-b-2 border-[#ed3237] bg-red-50 text-[#ed3237]"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <FaCalculator size={14} />
              Calculator
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "converter" ? <UnitConverter /> : <Calculator />}
        </div>
      )}
    </div>
  );
}
