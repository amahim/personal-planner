"use client";

import { useState, useRef } from "react";
import Navbar from "@/components/Navbar";
import DailyPlanner from "@/components/DailyPlanner";
import Sidebar from "@/components/Sidebar";
import TaskModal from "@/components/TaskModal";
import { getBangladeshTime } from "@/lib/timeUtils";
import { ITask } from "@/models/Task";

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(getBangladeshTime());
  const [modalDate, setModalDate] = useState(getBangladeshTime());

  const handleDateSelect = (date: Date) => {
    setCurrentDate(date);
  };

  const handleTasksUpdate = () => {
    // Trigger reload of tasks in DailyPlanner by changing the date
    // This will cause the useEffect to re-fetch tasks
    setCurrentDate(new Date(currentDate));
  };

  const handleEditTask = (task: ITask, date: Date) => {
    // Set the modal date to the task's date
    setModalDate(date);
    // Open the modal
    setIsModalOpen(true);
  };

  const handleCreateClick = () => {
    // Set modal date to current date
    setModalDate(currentDate);
    // Open the modal
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar
        onMenuClick={() => setIsSidebarOpen(true)}
        onCreateClick={handleCreateClick}
        currentDate={currentDate}
      />
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onDateSelect={handleDateSelect}
      />
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialDate={modalDate}
        onTasksUpdate={handleTasksUpdate}
      />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-[1400px]">
        <DailyPlanner
          currentDate={currentDate}
          onDateChange={setCurrentDate}
          onEditTask={handleEditTask}
        />
      </main>
    </div>
  );
}
