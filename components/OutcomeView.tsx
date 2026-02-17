"use client";

import { useState, useEffect } from "react";
import { X, CheckCircle2, Circle } from "lucide-react";
import { format12Hour, formatDateForInput } from "@/lib/timeUtils";
import { ITask } from "@/models/Task";

interface OutcomeViewProps {
  isOpen: boolean;
  onClose: () => void;
  currentDate: Date;
  viewType?: "date" | "month" | "year";
}

interface DayTasks {
  date: string;
  tasks: ITask[];
}

export default function OutcomeView({
  isOpen,
  onClose,
  currentDate,
  viewType: initialViewType = "date",
}: OutcomeViewProps) {
  const [allTasks, setAllTasks] = useState<DayTasks[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewType, setViewType] = useState<"date" | "month" | "year">(
    initialViewType,
  );

  useEffect(() => {
    if (isOpen) {
      setViewType(initialViewType);
      loadTasks();
    }
  }, [isOpen, currentDate]);

  useEffect(() => {
    if (isOpen) {
      loadTasks();
    }
  }, [viewType]);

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

  if (!isOpen) return null;

  // Calculate statistics
  const allTasksList = allTasks.flatMap((dt) => dt.tasks);
  const doneTasks = allTasksList.filter((t) => t.status === "Complete");
  const undoneTasks = allTasksList.filter((t) => t.status === "NotDone");
  const totalTasks = allTasksList.length;
  const completionRate =
    totalTasks > 0 ? ((doneTasks.length / totalTasks) * 100).toFixed(1) : "0";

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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
          </div>

          {/* View Type Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setViewType("date")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                viewType === "date"
                  ? "bg-white text-green-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewType("month")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                viewType === "month"
                  ? "bg-white text-green-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewType("year")}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                viewType === "year"
                  ? "bg-white text-green-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Year
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/20 rounded-lg p-3 backdrop-blur-sm">
              <div className="text-white/80 text-xs font-semibold">
                Total Tasks
              </div>
              <div className="text-white text-2xl font-bold">{totalTasks}</div>
            </div>
            <div className="bg-green-500/30 rounded-lg p-3 backdrop-blur-sm">
              <div className="text-white/80 text-xs font-semibold">Done</div>
              <div className="text-white text-2xl font-bold">
                {doneTasks.length}
              </div>
            </div>
            <div className="bg-red-500/30 rounded-lg p-3 backdrop-blur-sm">
              <div className="text-white/80 text-xs font-semibold">Undone</div>
              <div className="text-white text-2xl font-bold">
                {undoneTasks.length}
              </div>
            </div>
            <div className="bg-yellow-500/30 rounded-lg p-3 backdrop-blur-sm">
              <div className="text-white/80 text-xs font-semibold">
                Completion
              </div>
              <div className="text-white text-2xl font-bold">
                {completionRate}%
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : totalTasks === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p>No tasks found for this period.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Done Tasks */}
              <div>
                <h3 className="text-lg font-bold text-green-700 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Done ({doneTasks.length})
                </h3>
                <div className="space-y-3">
                  {doneTasks.length === 0 ? (
                    <p className="text-gray-400 italic text-sm">
                      No completed tasks
                    </p>
                  ) : (
                    doneTasks.map((task, index) => {
                      const dayTask = allTasks.find((dt) =>
                        dt.tasks.some((t) => t._id === task._id),
                      );
                      return (
                        <div
                          key={index}
                          className="bg-green-50 border-l-4 border-green-500 p-3 rounded-r-lg"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="text-xs text-green-600 font-semibold mb-1">
                                {dayTask?.date} | {format12Hour(task.timeFrom)}{" "}
                                - {format12Hour(task.timeTo)}
                              </div>
                              <div className="text-sm text-gray-800">
                                {task.task}
                              </div>
                            </div>
                            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Undone Tasks */}
              <div>
                <h3 className="text-lg font-bold text-red-700 mb-4 flex items-center gap-2">
                  <Circle className="w-5 h-5" />
                  Undone ({undoneTasks.length})
                </h3>
                <div className="space-y-3">
                  {undoneTasks.length === 0 ? (
                    <p className="text-gray-400 italic text-sm">
                      All tasks completed!
                    </p>
                  ) : (
                    undoneTasks.map((task, index) => {
                      const dayTask = allTasks.find((dt) =>
                        dt.tasks.some((t) => t._id === task._id),
                      );
                      return (
                        <div
                          key={index}
                          className="bg-red-50 border-l-4 border-red-500 p-3 rounded-r-lg"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="text-xs text-red-600 font-semibold mb-1">
                                {dayTask?.date} | {format12Hour(task.timeFrom)}{" "}
                                - {format12Hour(task.timeTo)}
                              </div>
                              <div className="text-sm text-gray-800">
                                {task.task}
                              </div>
                            </div>
                            <Circle className="w-5 h-5 text-red-600 flex-shrink-0" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
