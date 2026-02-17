"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import {
  format12Hour,
  formatDateForInput,
  getBangladeshTime,
} from "@/lib/timeUtils";
import { ITask } from "@/models/Task";

interface DayTasks {
  date: string;
  tasks: ITask[];
}

export default function OutcomePage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(getBangladeshTime());
  const [allTasks, setAllTasks] = useState<DayTasks[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewType, setViewType] = useState<"date" | "month" | "year">("date");

  useEffect(() => {
    loadTasks();
  }, [viewType, currentDate]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const tasks: DayTasks[] = [];
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();

      if (viewType === "date") {
        // Load tasks for single date
        const dateStr = formatDateForInput(currentDate);
        const response = await fetch(`/api/tasks?date=${dateStr}`);
        const data = await response.json();
        if (data.tasks && data.tasks.length > 0) {
          tasks.push({
            date: currentDate.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            tasks: data.tasks,
          });
        }
      } else if (viewType === "month") {
        // Load tasks for entire month
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(year, month, day);
          const dateStr = formatDateForInput(date);
          try {
            const response = await fetch(`/api/tasks?date=${dateStr}`);
            const data = await response.json();
            if (data.tasks && data.tasks.length > 0) {
              tasks.push({
                date: date.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
                tasks: data.tasks,
              });
            }
          } catch (error) {
            console.error(`Error fetching ${dateStr}:`, error);
          }
        }
      } else if (viewType === "year") {
        // Load tasks for entire year
        for (let m = 0; m < 12; m++) {
          const daysInMonth = new Date(year, m + 1, 0).getDate();
          for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, m, day);
            const dateStr = formatDateForInput(date);
            try {
              const response = await fetch(`/api/tasks?date=${dateStr}`);
              const data = await response.json();
              if (data.tasks && data.tasks.length > 0) {
                tasks.push({
                  date: date.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }),
                  tasks: data.tasks,
                });
              }
            } catch (error) {
              console.error(`Error fetching ${dateStr}:`, error);
            }
          }
        }
      }

      setAllTasks(tasks);
    } catch (error) {
      console.error("Error loading tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const totalTasks = allTasks.reduce((sum, day) => sum + day.tasks.length, 0);
    const doneTasks = allTasks.reduce(
      (sum, day) =>
        sum + day.tasks.filter((t) => t.status === "Complete").length,
      0,
    );
    const undoneTasks = totalTasks - doneTasks;
    const completionRate =
      totalTasks > 0 ? ((doneTasks / totalTasks) * 100).toFixed(1) : "0";

    return { totalTasks, doneTasks, undoneTasks, completionRate };
  };

  const stats = calculateStats();

  let title = "";
  if (viewType === "date") {
    title = `Outcome - ${currentDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })}`;
  } else if (viewType === "month") {
    title = `Outcome - ${currentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })}`;
  } else {
    title = `Outcome - ${currentDate.getFullYear()}`;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-6xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-2xl shadow-2xl p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => router.push("/")}
                className="p-1.5 sm:p-2 rounded-full hover:bg-white/20 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </button>
              <h1 className="text-base sm:text-xl md:text-2xl font-bold text-white">
                {title}
              </h1>
            </div>
          </div>

          {/* View Type Toggle */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setViewType("date")}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                viewType === "date"
                  ? "bg-white text-green-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewType("month")}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                viewType === "month"
                  ? "bg-white text-green-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewType("year")}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                viewType === "year"
                  ? "bg-white text-green-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Year
            </button>
          </div>

          {/* Date/Month/Year Pickers */}
          <div className="flex flex-wrap gap-2 mb-4">
            {viewType === "date" && (
              <input
                type="date"
                value={formatDateForInput(currentDate)}
                onChange={(e) => {
                  const newDate = new Date(e.target.value + "T00:00:00");
                  setCurrentDate(newDate);
                }}
                className="px-3 py-2 bg-white text-gray-800 rounded-lg font-medium cursor-pointer hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white transition-colors text-sm sm:text-base"
              />
            )}
            {viewType === "month" && (
              <input
                type="month"
                value={`${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`}
                onChange={(e) => {
                  const [year, month] = e.target.value.split("-");
                  const newDate = new Date(
                    parseInt(year),
                    parseInt(month) - 1,
                    1,
                  );
                  setCurrentDate(newDate);
                }}
                className="px-3 py-2 bg-white text-gray-800 rounded-lg font-medium cursor-pointer hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white transition-colors text-sm sm:text-base"
              />
            )}
            {viewType === "year" && (
              <select
                value={currentDate.getFullYear()}
                onChange={(e) => {
                  const newDate = new Date(parseInt(e.target.value), 0, 1);
                  setCurrentDate(newDate);
                }}
                className="px-3 py-2 bg-white text-gray-800 rounded-lg font-medium cursor-pointer hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white transition-colors text-sm sm:text-base"
              >
                {Array.from({ length: 10 }, (_, i) => {
                  const year = new Date().getFullYear() - 5 + i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
            )}
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 sm:p-4 shadow-lg">
              <div className="text-xs sm:text-sm text-gray-600 mb-1">
                Total Tasks
              </div>
              <div className="text-xl sm:text-2xl font-bold text-gray-800">
                {stats.totalTasks}
              </div>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 sm:p-4 shadow-lg">
              <div className="text-xs sm:text-sm text-gray-600 mb-1">Done</div>
              <div className="text-xl sm:text-2xl font-bold text-green-600">
                {stats.doneTasks}
              </div>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 sm:p-4 shadow-lg">
              <div className="text-xs sm:text-sm text-gray-600 mb-1">
                Undone
              </div>
              <div className="text-xl sm:text-2xl font-bold text-red-600">
                {stats.undoneTasks}
              </div>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 sm:p-4 shadow-lg">
              <div className="text-xs sm:text-sm text-gray-600 mb-1">
                Completion
              </div>
              <div className="text-xl sm:text-2xl font-bold text-blue-600">
                {stats.completionRate}%
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-xl p-12">
            <div className="text-center text-lg text-gray-600">
              Loading tasks...
            </div>
          </div>
        ) : stats.totalTasks === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12">
            <div className="text-center text-lg text-gray-600">
              No tasks found for the selected period
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Done Tasks */}
            <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-green-200">
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                <h2 className="text-lg sm:text-xl font-bold text-green-600">
                  Done Tasks ({stats.doneTasks})
                </h2>
              </div>
              <div className="space-y-3 sm:space-y-4 max-h-[500px] sm:max-h-[600px] overflow-y-auto">
                {allTasks.map((dayTask, dayIndex) =>
                  dayTask.tasks
                    .filter((task) => task.status === "Complete")
                    .map((task, taskIndex) => (
                      <div
                        key={`done-${dayIndex}-${taskIndex}`}
                        className="p-3 sm:p-4 rounded-lg bg-green-50 border-l-4 border-green-500 shadow-sm"
                      >
                        <div className="flex items-start gap-2 sm:gap-3">
                          <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-gray-500 mb-1">
                              {dayTask.date}
                            </div>
                            <div className="text-sm font-medium text-gray-800 mb-1 break-words">
                              {task.task}
                            </div>
                            <div className="text-xs text-gray-600">
                              {format12Hour(task.timeFrom)} -{" "}
                              {format12Hour(task.timeTo)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )),
                )}
              </div>
            </div>

            {/* Undone Tasks */}
            <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-red-200">
                <Circle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
                <h2 className="text-lg sm:text-xl font-bold text-red-600">
                  Undone Tasks ({stats.undoneTasks})
                </h2>
              </div>
              <div className="space-y-3 sm:space-y-4 max-h-[500px] sm:max-h-[600px] overflow-y-auto">
                {allTasks.map((dayTask, dayIndex) =>
                  dayTask.tasks
                    .filter((task) => task.status === "NotDone")
                    .map((task, taskIndex) => (
                      <div
                        key={`undone-${dayIndex}-${taskIndex}`}
                        className="p-3 sm:p-4 rounded-lg bg-red-50 border-l-4 border-red-500 shadow-sm"
                      >
                        <div className="flex items-start gap-2 sm:gap-3">
                          <Circle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-gray-500 mb-1">
                              {dayTask.date}
                            </div>
                            <div className="text-sm font-medium text-gray-800 mb-1 break-words">
                              {task.task}
                            </div>
                            <div className="text-xs text-gray-600">
                              {format12Hour(task.timeFrom)} -{" "}
                              {format12Hour(task.timeTo)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )),
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
