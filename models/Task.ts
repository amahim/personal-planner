import mongoose, { Schema, Document, Model } from "mongoose";

// Period types based on the time ranges
export type PeriodType =
  | "Morning"
  | "Noon"
  | "Afternoon"
  | "Evening"
  | "Night"
  | "Midnight";

// Status types
export type TaskStatus = "Complete" | "NotDone";

// Interface for a single task
export interface ITask {
  _id?: string;
  timeFrom: string;
  timeTo: string;
  task: string;
  period: PeriodType;
  status: TaskStatus;
}

// Interface for daily routine document
export interface IDailyRoutine extends Document {
  date: Date;
  tasks: ITask[];
  createdAt: Date;
  updatedAt: Date;
}

// Task schema
const TaskSchema = new Schema<ITask>({
  timeFrom: {
    type: String,
    required: true,
  },
  timeTo: {
    type: String,
    required: true,
  },
  task: {
    type: String,
    required: true,
  },
  period: {
    type: String,
    enum: ["Morning", "Noon", "Afternoon", "Evening", "Night", "Midnight"],
    required: true,
  },
  status: {
    type: String,
    enum: ["Complete", "NotDone"],
    default: "NotDone",
    required: true,
  },
});

// Daily routine schema
const DailyRoutineSchema = new Schema<IDailyRoutine>(
  {
    date: {
      type: Date,
      required: true,
      unique: true,
    },
    tasks: [TaskSchema],
  },
  {
    timestamps: true,
  },
);

// Create index on date for faster queries
DailyRoutineSchema.index({ date: 1 });

// Prevent model re-compilation in development
const DailyRoutine: Model<IDailyRoutine> =
  mongoose.models.DailyRoutine ||
  mongoose.model<IDailyRoutine>("DailyRoutine", DailyRoutineSchema);

export default DailyRoutine;
