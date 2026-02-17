"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  TIME_PERIODS,
  format12Hour,
  formatDateForInput,
  getBangladeshTime,
} from "@/lib/timeUtils";
import { ITask } from "@/models/Task";

interface DayTasks {
  date: string;
  tasks: ITask[];
}

export default function MonthViewPage() {
  const router = useRouter();
  const [currentDate] = useState(getBangladeshTime());
  const [monthTasks, setMonthTasks] = useState<DayTasks[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMonthTasks();
  }, []);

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

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => router.push("/")}
                className="p-1.5 sm:p-2 rounded-full hover:bg-white/20 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
              </button>
              <h1 className="text-base sm:text-xl md:text-2xl font-bold text-white">
                Full Month Tasks - {monthName}
              </h1>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center p-8 sm:p-12">
                <div className="text-base sm:text-lg text-gray-600">
                  Loading tasks...
                </div>
              </div>
            ) : monthTasks.length === 0 ? (
              <div className="flex items-center justify-center p-8 sm:p-12">
                <div className="text-base sm:text-lg text-gray-600">
                  No tasks found for this month
                </div>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-indigo-100 to-purple-100 border-b-2 border-indigo-200">
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-bold text-indigo-800 border-r-2 border-indigo-200 sticky left-0 bg-indigo-50 min-w-[80px] sm:min-w-[100px]">
                      Date
                    </th>
                    {TIME_PERIODS.map((period) => (
                      <th
                        key={period.name}
                        className="px-2 sm:px-4 py-2 sm:py-3 text-center text-xs sm:text-sm font-bold text-indigo-800 border-r-2 border-indigo-200 min-w-[150px] sm:min-w-[200px]"
                      >
                        <div>{period.name}</div>
                        <div className="text-[10px] sm:text-xs font-normal text-indigo-600 mt-0.5 sm:mt-1">
                          {period.timeRange}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthTasks.map((dayTask, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold text-gray-800 border-r-2 border-gray-200 sticky left-0 bg-white">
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
                            className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm border-r-2 border-gray-200"
                          >
                            {periodTasks.length > 0 ? (
                              <div className="space-y-1.5 sm:space-y-2">
                                {periodTasks.map((task, taskIndex) => (
                                  <div
                                    key={taskIndex}
                                    className={`p-1.5 sm:p-2 rounded-lg shadow-sm border-l-4 ${
                                      period.name === "Morning"
                                        ? "bg-amber-50 border-amber-400"
                                        : period.name === "Noon"
                                          ? "bg-orange-50 border-orange-400"
                                          : period.name === "Afternoon"
                                            ? "bg-yellow-50 border-yellow-400"
                                            : period.name === "Evening"
                                              ? "bg-purple-50 border-purple-400"
                                              : period.name === "Night"
                                                ? "bg-indigo-50 border-indigo-400"
                                                : "bg-blue-50 border-blue-400"
                                    }`}
                                  >
                                    <div className="text-[10px] sm:text-xs text-gray-600 mb-1">
                                      {format12Hour(task.timeFrom)} -{" "}
                                      {format12Hour(task.timeTo)}
                                    </div>
                                    <div className="text-xs sm:text-sm text-gray-800 break-words">
                                      {task.task}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center text-gray-400 text-xs">
                                -
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
