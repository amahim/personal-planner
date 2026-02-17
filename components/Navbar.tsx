"use client";

import Link from "next/link";
import { Menu, Plus } from "lucide-react";
import { getMonthYear } from "@/lib/timeUtils";

interface NavbarProps {
  onMenuClick: () => void;
  onCreateClick: () => void;
  currentDate: Date;
}

export default function Navbar({
  onMenuClick,
  onCreateClick,
  currentDate,
}: NavbarProps) {
  const monthYear = getMonthYear(currentDate);

  return (
    <nav className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 border-b-4 border-indigo-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop Layout - All in one row */}
        <div className="hidden md:flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-sm"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 text-white" />
            </button>
            <h1 className="text-xl font-bold text-white drop-shadow-md">
              Planner by Mahim
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onCreateClick}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-lg hover:from-green-500 hover:to-emerald-600 transition-all shadow-md font-semibold"
            >
              <Plus className="w-5 h-5" />
              Create
            </button>
            <Link
              href="/month-view"
              className="px-4 py-2 bg-white/90 text-indigo-700 rounded-lg hover:bg-white transition-colors font-semibold shadow-sm"
            >
              View all
            </Link>
            <span className="px-4 py-2 bg-white/90 text-indigo-700 rounded-lg font-bold shadow-sm">
              {monthYear}
            </span>
          </div>
        </div>

        {/* Mobile Layout - Two rows */}
        <div className="md:hidden">
          {/* First row: Menu, Name, Create */}
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={onMenuClick}
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-sm"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5 text-white" />
              </button>
              <h1 className="text-lg font-bold text-white drop-shadow-md">
                Planner by Mahim
              </h1>
            </div>
            <button
              onClick={onCreateClick}
              className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-lg hover:from-green-500 hover:to-emerald-600 transition-all shadow-md text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              Create
            </button>
          </div>

          {/* Second row: View all, Month */}
          <div className="flex items-center justify-between pb-3">
            <Link
              href="/month-view"
              className="px-3 py-2 bg-white/90 text-indigo-700 rounded-lg hover:bg-white transition-colors text-sm font-semibold shadow-sm"
            >
              View all
            </Link>
            <span className="px-3 py-2 bg-white/90 text-indigo-700 rounded-lg font-bold text-sm shadow-sm">
              {monthYear}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
