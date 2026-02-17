"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onDateSelect: (date: Date) => void;
}

const MONTHS = [
  "Jan",
  "Feb",
  "March",
  "April",
  "May",
  "June",
  "July",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function Sidebar({
  isOpen,
  onClose,
  onDateSelect,
}: SidebarProps) {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const handlePrevYear = () => {
    setSelectedYear((prev) => prev - 1);
  };

  const handleNextYear = () => {
    setSelectedYear((prev) => prev + 1);
  };

  const handleMonthClick = (monthIndex: number) => {
    const now = new Date();
    const isCurrentMonthAndYear =
      monthIndex === now.getMonth() && selectedYear === now.getFullYear();

    // If selecting current month/year, use today's date, otherwise use 1st
    const selectedDate = isCurrentMonthAndYear
      ? now
      : new Date(selectedYear, monthIndex, 1);

    onDateSelect(selectedDate);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-r-4 border-indigo-500 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">Dashboard</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Year Selector */}
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-4 shadow-lg">
              <button
                onClick={handlePrevYear}
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-white" />
              </button>
              <span className="text-3xl font-bold text-white">
                {selectedYear}
              </span>
              <button
                onClick={handleNextYear}
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Months List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {MONTHS.map((month, index) => {
              const isCurrentMonth =
                index === currentDate.getMonth() &&
                selectedYear === currentDate.getFullYear();

              return (
                <button
                  key={month}
                  onClick={() => handleMonthClick(index)}
                  className={`w-full text-left px-6 py-4 rounded-xl font-semibold transition-all transform hover:scale-105 hover:shadow-lg ${
                    isCurrentMonth
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md"
                      : "bg-slate-700 hover:bg-slate-600 text-slate-200"
                  }`}
                >
                  {month}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-700">
            <div className="text-center text-slate-400 text-sm">
              <p className="font-medium">Planner by Mahim</p>
              <p className="text-xs mt-1">Bangladesh Time (GMT+6)</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
