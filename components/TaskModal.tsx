"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2, Edit2, Save } from "lucide-react";
import { ITask } from "@/models/Task";
import { formatDateForInput } from "@/lib/timeUtils";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate: Date;
  onTasksUpdate: () => void;
}

interface TaskInput {
  timeFrom: string;
  timeTo: string;
  task: string;
  status: "Complete" | "NotDone";
  _id?: string;
}

export default function TaskModal({
  isOpen,
  onClose,
  initialDate,
  onTasksUpdate,
}: TaskModalProps) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [taskInputs, setTaskInputs] = useState<TaskInput[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Format date as YYYY-MM-DD in Bangladesh timezone
      const dateStr = formatDateForInput(initialDate);
      setSelectedDate(dateStr);
      // Load existing tasks for the date
      loadTasks(dateStr);
    }
  }, [isOpen, initialDate]);

  const loadTasks = async (dateStr: string) => {
    try {
      const response = await fetch(`/api/tasks?date=${dateStr}`);
      const data = await response.json();
      if (data.tasks && data.tasks.length > 0) {
        // Sort tasks by start time
        const sortedTasks = data.tasks.sort((a: ITask, b: ITask) => {
          const timeA = a.timeFrom.split(":").map(Number);
          const timeB = b.timeFrom.split(":").map(Number);
          const minutesA = timeA[0] * 60 + timeA[1];
          const minutesB = timeB[0] * 60 + timeB[1];
          return minutesA - minutesB;
        });

        setTaskInputs(
          sortedTasks.map((t: ITask) => ({
            timeFrom: t.timeFrom,
            timeTo: t.timeTo,
            task: t.task,
            status: t.status,
            _id: t._id,
          })),
        );
      } else {
        setTaskInputs([]);
      }
    } catch (error) {
      console.error("Error loading tasks:", error);
      setTaskInputs([]);
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    loadTasks(newDate);
  };

  const addTaskInput = () => {
    setTaskInputs([
      ...taskInputs,
      { timeFrom: "", timeTo: "", task: "", status: "NotDone" },
    ]);
  };

  const removeTaskInput = (index: number) => {
    setTaskInputs(taskInputs.filter((_, i) => i !== index));
  };

  const updateTaskInput = (
    index: number,
    field: keyof TaskInput,
    value: string,
  ) => {
    const updated = [...taskInputs];
    updated[index] = { ...updated[index], [field]: value };
    setTaskInputs(updated);
  };

  const handleSave = async () => {
    // Validate inputs
    const validTasks = taskInputs.filter(
      (t) => t.timeFrom && t.timeTo && t.task.trim(),
    );

    if (validTasks.length === 0) {
      alert("Please add at least one valid task");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date: selectedDate,
          tasks: validTasks,
        }),
      });

      if (response.ok) {
        onTasksUpdate();
        onClose();
        setTaskInputs([]);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || "Failed to save tasks"}`);
      }
    } catch (error) {
      console.error("Error saving tasks:", error);
      alert("Failed to save tasks");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-4 sm:p-6 flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Manage Tasks
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Date Picker */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="w-full px-4 py-3 border-2 border-indigo-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-lg text-gray-800"
            />
          </div>

          {/* Info Note */}
          <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-r-lg">
            <p className="text-sm text-blue-800">
              💡 You can create multiple tasks with overlapping times. Tasks
              will be displayed in their time periods sorted by start time.
            </p>
          </div>

          {/* Add Task Button */}
          <button
            onClick={addTaskInput}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-lg hover:from-green-500 hover:to-emerald-600 transition-all shadow-md font-semibold"
          >
            <Plus className="w-5 h-5" />
            Add Task
          </button>

          {/* Task Inputs */}
          {taskInputs.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>No tasks yet. Click "Add Task" to create one.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {taskInputs.map((taskInput, index) => (
                <div
                  key={index}
                  className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200 space-y-3"
                >
                  {/* Time Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Time From
                      </label>
                      <input
                        type="time"
                        value={taskInput.timeFrom}
                        onChange={(e) =>
                          updateTaskInput(index, "timeFrom", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-gray-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">
                        Time To
                      </label>
                      <input
                        type="time"
                        value={taskInput.timeTo}
                        onChange={(e) =>
                          updateTaskInput(index, "timeTo", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-gray-800"
                      />
                    </div>
                  </div>

                  {/* Task Text */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Task Description
                    </label>
                    <textarea
                      value={taskInput.task}
                      onChange={(e) =>
                        updateTaskInput(index, "task", e.target.value)
                      }
                      placeholder="Enter task description..."
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all resize-none text-gray-800"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Status
                    </label>
                    <select
                      value={taskInput.status}
                      onChange={(e) =>
                        updateTaskInput(
                          index,
                          "status",
                          e.target.value as "Complete" | "NotDone",
                        )
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-gray-800"
                    >
                      <option value="NotDone">Not Done</option>
                      <option value="Complete">Complete</option>
                    </select>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeTaskInput(index)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-semibold"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove Task
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 sm:p-6 bg-gray-50 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save All Tasks
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
