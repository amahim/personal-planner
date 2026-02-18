"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  CheckCircle2,
  Circle,
  Trash2,
} from "lucide-react";
import {
  TIME_PERIODS,
  formatDate,
  formatTimeRange,
  formatDateForInput,
} from "@/lib/timeUtils";
import { ITask } from "@/models/Task";

interface DailyPlannerProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onEditTask?: (task: ITask, date: Date) => void;
}

export default function DailyPlanner({
  currentDate,
  onDateChange,
  onEditTask,
}: DailyPlannerProps) {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<ITask | null>(null);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const dateStr = formatDateForInput(currentDate);
      console.log("📅 DailyPlanner loading tasks for:", dateStr);
      const response = await fetch(`/api/tasks?date=${dateStr}`);
      const data = await response.json();
      if (data.tasks) {
        console.log(
          "✅ DailyPlanner loaded",
          data.tasks.length,
          "tasks:",
          data.tasks,
        );
        setTasks(data.tasks);
      } else {
        console.log("ℹ️ No tasks found for this date");
        setTasks([]);
      }
    } catch (error) {
      console.error("Error loading tasks:", error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch tasks whenever currentDate changes
  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDate]);

  const toggleTaskStatus = async (task: ITask) => {
    const newStatus = task.status === "Complete" ? "NotDone" : "Complete";
    try {
      const dateStr = formatDateForInput(currentDate);
      const response = await fetch("/api/tasks", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date: dateStr,
          task: { ...task, status: newStatus },
        }),
      });
      if (response.ok) {
        loadTasks();
      }
    } catch (error) {
      console.error("Error toggling task status:", error);
    }
  };

  const deleteTask = async (task: ITask) => {
    setTaskToDelete(task);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;

    try {
      const dateStr = formatDateForInput(currentDate);
      const response = await fetch(
        `/api/tasks?date=${dateStr}&taskId=${taskToDelete._id}`,
        {
          method: "DELETE",
        },
      );
      if (response.ok) {
        loadTasks();
      }
    } catch (error) {
      console.error("Error deleting task:", error);
    } finally {
      setShowDeleteModal(false);
      setTaskToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  const handlePrevDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    onDateChange(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    onDateChange(newDate);
  };

  // Group tasks by period and sort by start time
  const getTasksByPeriod = (periodName: string) => {
    return tasks
      .filter((task) => task.period === periodName)
      .sort((a, b) => {
        // Sort by start time (timeFrom)
        const timeA = a.timeFrom.split(":").map(Number);
        const timeB = b.timeFrom.split(":").map(Number);
        const minutesA = timeA[0] * 60 + timeA[1];
        const minutesB = timeB[0] * 60 + timeB[1];
        return minutesA - minutesB;
      });
  };

  // Color mapping for each period
  const periodColors: Record<
    string,
    { bg: string; text: string; border: string; hover: string }
  > = {
    Morning: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      border: "border-amber-200",
      hover: "hover:bg-amber-100",
    },
    Noon: {
      bg: "bg-orange-50",
      text: "text-orange-700",
      border: "border-orange-200",
      hover: "hover:bg-orange-100",
    },
    Afternoon: {
      bg: "bg-sky-50",
      text: "text-sky-700",
      border: "border-sky-200",
      hover: "hover:bg-sky-100",
    },
    Evening: {
      bg: "bg-purple-50",
      text: "text-purple-700",
      border: "border-purple-200",
      hover: "hover:bg-purple-100",
    },
    Night: {
      bg: "bg-indigo-50",
      text: "text-indigo-700",
      border: "border-indigo-200",
      hover: "hover:bg-indigo-100",
    },
    Midnight: {
      bg: "bg-slate-400",
      text: "text-gray-200",
      border: "border-slate-600",
      hover: "hover:bg-slate-700",
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
      {/* Date Navigation Header */}
      <div className="border-b-2 border-blue-200 p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handlePrevDay}
              className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-5 h-5 text-blue-700" />
            </button>

            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-gray-800 px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200">
                {formatDate(currentDate)}
              </span>
            </div>

            <button
              onClick={handleNextDay}
              className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors"
              aria-label="Next day"
            >
              <ChevronRight className="w-5 h-5 text-blue-700" />
            </button>

            <input
              type="date"
              value={formatDateForInput(currentDate)}
              onChange={(e) => {
                const newDate = new Date(e.target.value + "T00:00:00");
                onDateChange(newDate);
              }}
              className="px-3 py-2 border-2 border-blue-300 rounded-lg text-gray-700 font-medium cursor-pointer hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
          </div>

          <Link
            href="/outcome"
            className="px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md font-medium"
          >
            Outcome
          </Link>
        </div>

        {/* Mobile Layout */}
        <div className="md:hidden flex items-start justify-between gap-3">
          <div className="flex-1 flex flex-col gap-3">
            {/* Date display with navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevDay}
                className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors shrink-0"
                aria-label="Previous day"
              >
                <ChevronLeft className="w-4 h-4 text-blue-700" />
              </button>

              <span className="text-base font-bold text-gray-800 px-3 py-2 bg-white rounded-lg shadow-sm border border-gray-200 flex-1 text-center">
                {formatDate(currentDate)}
              </span>

              <button
                onClick={handleNextDay}
                className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors shrink-0"
                aria-label="Next day"
              >
                <ChevronRight className="w-4 h-4 text-blue-700" />
              </button>
            </div>

            {/* Date picker */}
            <input
              type="date"
              value={formatDateForInput(currentDate)}
              onChange={(e) => {
                const newDate = new Date(e.target.value + "T00:00:00");
                onDateChange(newDate);
              }}
              className="w-full px-3 py-2 border-2 border-blue-300 rounded-lg text-gray-700 font-medium cursor-pointer hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors text-sm"
            />
          </div>

          <Link
            href="/outcome"
            className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md font-medium text-sm shrink-0 self-start"
          >
            Outcome
          </Link>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Periods Table */}
      {!loading && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-indigo-100 to-purple-100 border-b-2 border-indigo-200">
                <th className="px-6 py-3 text-left text-sm font-bold text-indigo-800 w-48">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-sm font-bold text-indigo-800 min-w-[180px]">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-sm font-bold text-indigo-800">
                  Task
                </th>
                <th className="px-6 py-3 text-center text-sm font-bold text-indigo-800 w-32">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {TIME_PERIODS.map((period) => {
                const periodTasks = getTasksByPeriod(period.name);
                const hasNoTasks = periodTasks.length === 0;
                const colors =
                  periodColors[period.name] || periodColors.Morning;

                // For periods with no tasks, show one empty row
                if (hasNoTasks) {
                  return (
                    <tr
                      key={period.name}
                      className={`border-b ${colors.border} ${colors.hover} transition-colors`}
                    >
                      <td
                        className={`px-6 py-8 align-top ${colors.bg} border-r-2 ${colors.border}`}
                      >
                        <div className={`font-bold ${colors.text} text-lg`}>
                          {period.name}
                        </div>
                        <div
                          className={`text-xs ${colors.text} opacity-70 mt-1`}
                        >
                          {period.timeRange}
                        </div>
                      </td>
                      <td
                        className="px-6 py-8 align-top text-gray-400 text-sm bg-gray-50"
                        colSpan={3}
                      >
                        <span className="italic">No tasks scheduled</span>
                      </td>
                    </tr>
                  );
                }

                // For periods with tasks, show multiple rows (first row has period name, others don't)
                return periodTasks.map((task, index) => (
                  <tr
                    key={`${period.name}-${index}`}
                    className={`border-b ${colors.border} ${colors.hover} transition-colors group`}
                  >
                    {index === 0 ? (
                      <td
                        className={`px-6 py-4 align-top ${colors.bg} border-r-2 ${colors.border}`}
                        rowSpan={periodTasks.length}
                      >
                        <div className={`font-bold ${colors.text} text-lg`}>
                          {period.name}
                        </div>
                        <div
                          className={`text-xs ${colors.text} opacity-70 mt-1`}
                        >
                          {period.timeRange}
                        </div>
                      </td>
                    ) : null}
                    <td className="px-6 py-4 align-top text-sm font-medium text-gray-700 bg-white whitespace-nowrap">
                      {formatTimeRange(task.timeFrom, task.timeTo)}
                    </td>
                    <td className="px-6 py-4 align-top text-sm text-gray-800 bg-white">
                      {task.task}
                    </td>
                    <td className="px-6 py-4 align-top bg-white">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => toggleTaskStatus(task)}
                          className={`p-1.5 rounded-lg transition-all ${
                            task.status === "Complete"
                              ? "bg-green-100 hover:bg-green-200 text-green-700"
                              : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                          }`}
                          title={
                            task.status === "Complete"
                              ? "Mark as Not Done"
                              : "Mark as Complete"
                          }
                        >
                          {task.status === "Complete" ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <button
                          onClick={() => onEditTask?.(task, currentDate)}
                          className="p-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-all"
                          title="Edit Task"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => deleteTask(task)}
                          className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 transition-all"
                          title="Delete Task"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ));
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Delete Task</h3>
            </div>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this task? This action cannot be
              undone.
            </p>

            {taskToDelete && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6 border-l-4 border-red-500">
                <div className="text-sm font-medium text-gray-800 mb-1">
                  {taskToDelete.task}
                </div>
                <div className="text-xs text-gray-600">
                  {formatTimeRange(taskToDelete.timeFrom, taskToDelete.timeTo)}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={cancelDelete}
                className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
