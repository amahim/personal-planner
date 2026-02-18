import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import DailyRoutine from "@/models/Task";
import { TIME_PERIODS } from "@/lib/timeUtils";

// Helper function to determine period based on time
function getPeriodFromTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const totalMinutes = hours * 60 + minutes;

  for (const period of TIME_PERIODS) {
    const [startHours, startMinutes] = period.startTime.split(":").map(Number);
    const [endHours, endMinutes] = period.endTime.split(":").map(Number);
    const startTotalMinutes = startHours * 60 + startMinutes;
    let endTotalMinutes = endHours * 60 + endMinutes;

    // Handle periods that cross midnight
    if (endTotalMinutes < startTotalMinutes) {
      endTotalMinutes += 24 * 60;
    }

    // Check if time falls within this period
    if (totalMinutes >= startTotalMinutes && totalMinutes <= endTotalMinutes) {
      return period.name;
    }

    // Handle midnight crossover for the time itself
    if (totalMinutes < startTotalMinutes && endTotalMinutes > 24 * 60) {
      const adjustedTotalMinutes = totalMinutes + 24 * 60;
      if (
        adjustedTotalMinutes >= startTotalMinutes &&
        adjustedTotalMinutes <= endTotalMinutes
      ) {
        return period.name;
      }
    }
  }

  return "Morning"; // Default fallback
}

// GET: Fetch tasks for a specific date
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const dateStr = searchParams.get("date");

    if (!dateStr) {
      return NextResponse.json(
        { error: "Date parameter is required" },
        { status: 400 },
      );
    }

    // Parse the date and set it to start of day in UTC
    const date = new Date(dateStr);
    date.setUTCHours(0, 0, 0, 0);

    console.log(
      "🔍 Fetching tasks for date:",
      dateStr,
      "(UTC:",
      date.toISOString(),
      ")",
    );

    const dailyRoutine = await DailyRoutine.findOne({ date });

    if (!dailyRoutine) {
      console.log("ℹ️ No daily routine found for this date");
      return NextResponse.json({ tasks: [] }, { status: 200 });
    }

    console.log("✅ Found", dailyRoutine.tasks.length, "tasks for this date");
    return NextResponse.json({ tasks: dailyRoutine.tasks }, { status: 200 });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 },
    );
  }
}

// POST: Create or update tasks for a specific date
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { date: dateStr, tasks } = body;

    if (!dateStr || !tasks) {
      return NextResponse.json(
        { error: "Date and tasks are required" },
        { status: 400 },
      );
    }

    // Parse the date and set it to start of day in UTC
    const date = new Date(dateStr);
    date.setUTCHours(0, 0, 0, 0);

    // Add period to each task based on timeFrom
    const tasksWithPeriod = tasks.map((task: any) => ({
      ...task,
      period: getPeriodFromTime(task.timeFrom),
      status: task.status || "NotDone",
    }));

    console.log(
      `📝 Saving ${tasksWithPeriod.length} tasks for date ${dateStr}:`,
      tasksWithPeriod,
    );

    // Use findOneAndUpdate with upsert to create or update
    const dailyRoutine = await DailyRoutine.findOneAndUpdate(
      { date },
      { date, tasks: tasksWithPeriod },
      { new: true, upsert: true },
    );

    console.log(
      `✅ Saved successfully. Total tasks in DB: ${dailyRoutine.tasks.length}`,
    );

    return NextResponse.json(
      { message: "Tasks saved successfully", tasks: dailyRoutine.tasks },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error saving tasks:", error);
    return NextResponse.json(
      { error: "Failed to save tasks" },
      { status: 500 },
    );
  }
}

// PUT: Update specific fields of tasks or add new task
export async function PUT(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { date: dateStr, task } = body;

    if (!dateStr || !task) {
      return NextResponse.json(
        { error: "Date and task are required" },
        { status: 400 },
      );
    }

    // Parse the date and set it to start of day in UTC
    const date = new Date(dateStr);
    date.setUTCHours(0, 0, 0, 0);

    // Add period to task based on timeFrom
    const taskWithPeriod = {
      ...task,
      period: getPeriodFromTime(task.timeFrom),
    };

    let dailyRoutine = await DailyRoutine.findOne({ date });

    if (!dailyRoutine) {
      // Create new daily routine if it doesn't exist
      dailyRoutine = await DailyRoutine.create({
        date,
        tasks: [taskWithPeriod],
      });
    } else if (task._id) {
      // Update existing task
      const taskIndex = dailyRoutine.tasks.findIndex(
        (t: any) => t._id.toString() === task._id,
      );
      if (taskIndex !== -1) {
        dailyRoutine.tasks[taskIndex] = taskWithPeriod;
      } else {
        return NextResponse.json({ error: "Task not found" }, { status: 404 });
      }
      await dailyRoutine.save();
    } else {
      // Add new task
      dailyRoutine.tasks.push(taskWithPeriod);
      await dailyRoutine.save();
    }

    return NextResponse.json(
      { message: "Task updated successfully", tasks: dailyRoutine.tasks },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error updating task:", error);
    return NextResponse.json(
      { error: "Failed to update task" },
      { status: 500 },
    );
  }
}

// DELETE: Remove a specific task
export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const dateStr = searchParams.get("date");
    const taskId = searchParams.get("taskId");

    if (!dateStr || !taskId) {
      return NextResponse.json(
        { error: "Date and taskId are required" },
        { status: 400 },
      );
    }

    // Parse the date and set it to start of day in UTC
    const date = new Date(dateStr);
    date.setUTCHours(0, 0, 0, 0);

    const dailyRoutine = await DailyRoutine.findOne({ date });

    if (!dailyRoutine) {
      return NextResponse.json(
        { error: "Daily routine not found" },
        { status: 404 },
      );
    }

    // Remove the task
    dailyRoutine.tasks = dailyRoutine.tasks.filter(
      (t: any) => t._id.toString() !== taskId,
    );
    await dailyRoutine.save();

    return NextResponse.json(
      { message: "Task deleted successfully", tasks: dailyRoutine.tasks },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting task:", error);
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 },
    );
  }
}
