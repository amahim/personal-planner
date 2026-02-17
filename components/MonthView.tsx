"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import {
  TIME_PERIODS,
  format12Hour,
  formatDateForInput,
} from "@/lib/timeUtils";
import { ITask } from "@/models/Task";

interface MonthViewProps {
  isOpen: boolean;
  onClose: () => void;
  currentDate: Date;
}

interface DayTasks {
  date: string;
  tasks: ITask[];
}

export default function MonthView({
  isOpen,
  onClose,
  currentDate,
}: MonthViewProps) {
  const [monthTasks, setMonthTasks] = useState<DayTasks[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadMonthTasks();
    }
  }, [isOpen, currentDate]);

  const loadMonthTasks = async () => {
    setLoading(true);
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const allTasks: DayTasks[] = [];

      // Fetch tasks for each day of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateStr = formatDateForInput(date);

        try {
          const response = await fetch(`/api/tasks?date=${dateStr}`);
          const data = await response.json();

          if (data.tasks && data.tasks.length > 0) {
            allTasks.push({
              date: `${day} ${date.toLocaleDateString("en-US", { month: "short" })}`,
              tasks: data.tasks,
            });
          }
        } catch (error) {
          console.error(`Error fetching tasks for ${dateStr}:`, error);
        }
      }

      setMonthTasks(allTasks);
    } catch (error) {
      console.error("Error loading month tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTasksByPeriod = (dayTasks: ITask[], periodName: string) => {
    return dayTasks.filter((task) => task.period === periodName);
  };

  if (!isOpen) return null;

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-4 sm:p-6 flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Full Month Tasks - {monthName}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : monthTasks.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p>No tasks found for this month.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-indigo-100 to-purple-100 border-b-2 border-indigo-200">
                    <th className="px-4 py-3 text-left text-sm font-bold text-indigo-800 border-r-2 border-indigo-200 sticky left-0 bg-indigo-50 min-w-[100px]">
                      Date
                    </th>
                    {TIME_PERIODS.map((period) => (
                      <th
                        key={period.name}
                        className="px-4 py-3 text-center text-sm font-bold text-indigo-800 border-r-2 border-indigo-200 min-w-[200px]"
                      >
                        <div>{period.name}</div>
                        <div className="text-xs font-normal opacity-70">
                          {period.timeRange}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthTasks.map((dayTask, dayIndex) => (
                    <tr
                      key={dayIndex}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-bold text-gray-800 border-r-2 border-gray-200 sticky left-0 bg-white">
                        {dayTask.date}
                      </td>
                      {TIME_PERIODS.map((period) => {
                        const periodTasks = getTasksByPeriod(
                          dayTask.tasks,
                          period.name,
                        );
                        return (
                          <td
                            key={period.name}
                            className="px-4 py-3 text-sm border-r-2 border-gray-200 align-top"
                          >
                            {periodTasks.length === 0 ? (
                              <span className="text-gray-400 italic text-xs">
                                -
                              </span>
                            ) : (
                              <div className="space-y-2">
                                {periodTasks.map((task, taskIndex) => (
                                  <div
                                    key={taskIndex}
                                    className="bg-gray-50 p-2 rounded border border-gray-200"
                                  >
                                    <div className="text-xs font-semibold text-indigo-600 mb-1">
                                      {format12Hour(task.timeFrom)} -{" "}
                                      {format12Hour(task.timeTo)}
                                    </div>
                                    <div className="text-xs text-gray-700">
                                      {task.task}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
