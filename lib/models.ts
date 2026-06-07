import mongoose, { Schema, model, models } from "mongoose"

/* ------------------------------------------------------------------ */
/* User                                                                */
/* ------------------------------------------------------------------ */
const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["parent", "doctor", "babysitter", "admin"],
      default: "parent",
    },
    phone: { type: String, default: "" },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "" },
    // role-specific extras
    specialization: { type: String, default: "" }, // doctor
    experience: { type: Number, default: 0 }, // doctor / babysitter (years)
    charges: { type: Number, default: 0 }, // doctor / babysitter
    rating: { type: Number, default: 0 },
    location: { type: String, default: "" },
    available: { type: Boolean, default: true },
    resetToken: { type: String, default: "" },
    resetTokenExpiry: { type: Date },
    settings: {
      emailNotifications: { type: Boolean, default: true },
      pushNotifications: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Child                                                               */
/* ------------------------------------------------------------------ */
const ChildSchema = new Schema(
  {
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    dob: { type: Date, required: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    bloodGroup: { type: String, default: "" },
    allergies: { type: String, default: "" },
    medicalConditions: { type: String, default: "" },
    photo: { type: String, default: "" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* HealthRecord                                                        */
/* ------------------------------------------------------------------ */
const HealthRecordSchema = new Schema(
  {
    child: { type: Schema.Types.ObjectId, ref: "Child", required: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    type: { type: String, default: "checkup" }, // checkup, illness, prescription, lab
    description: { type: String, default: "" },
    doctorName: { type: String, default: "" },
    date: { type: Date, default: Date.now },
    attachments: [{ name: String, url: String, type: String }], // type: pdf/image
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Vaccination                                                         */
/* ------------------------------------------------------------------ */
const VaccinationSchema = new Schema(
  {
    child: { type: Schema.Types.ObjectId, ref: "Child", required: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["upcoming", "completed", "overdue"], default: "upcoming" },
    completedDate: { type: Date },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Activity                                                            */
/* ------------------------------------------------------------------ */
const ActivitySchema = new Schema(
  {
    child: { type: Schema.Types.ObjectId, ref: "Child", required: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["sleep", "feeding", "water", "study", "exercise", "play"],
      required: true,
    },
    value: { type: Number, required: true }, // hours, ml, glasses, etc.
    unit: { type: String, default: "" },
    date: { type: Date, default: Date.now },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* GrowthRecord                                                        */
/* ------------------------------------------------------------------ */
const GrowthRecordSchema = new Schema(
  {
    child: { type: Schema.Types.ObjectId, ref: "Child", required: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    height: { type: Number, required: true }, // cm
    weight: { type: Number, required: true }, // kg
    bmi: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Milestone                                                           */
/* ------------------------------------------------------------------ */
const MilestoneSchema = new Schema(
  {
    child: { type: Schema.Types.ObjectId, ref: "Child", required: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: "general" }, // crawling, walking, speaking, reading
    description: { type: String, default: "" },
    achievedDate: { type: Date },
    achieved: { type: Boolean, default: false },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* CommunityPost                                                       */
/* ------------------------------------------------------------------ */
const CommunityPostSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, enum: ["health", "education", "parenting", "nutrition"], default: "parenting" },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    image: { type: String, default: "" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Comment                                                             */
/* ------------------------------------------------------------------ */
const CommentSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: "CommunityPost", required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Appointment (Doctor consultation)                                   */
/* ------------------------------------------------------------------ */
const AppointmentSchema = new Schema(
  {
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    doctor: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    child: { type: Schema.Types.ObjectId, ref: "Child" },
    date: { type: Date, required: true },
    reason: { type: String, default: "" },
    status: { type: String, enum: ["pending", "confirmed", "completed", "cancelled"], default: "pending" },
    type: { type: String, enum: ["video", "in-person"], default: "video" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Booking (Babysitter)                                                */
/* ------------------------------------------------------------------ */
const BookingSchema = new Schema(
  {
    parent: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    babysitter: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, required: true },
    hours: { type: Number, default: 1 },
    totalCost: { type: Number, default: 0 },
    status: { type: String, enum: ["pending", "confirmed", "completed", "cancelled"], default: "pending" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Resource (Articles / Blogs)                                         */
/* ------------------------------------------------------------------ */
const ResourceSchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    excerpt: { type: String, default: "" },
    category: { type: String, default: "parenting" },
    type: { type: String, enum: ["article", "blog"], default: "article" },
    image: { type: String, default: "" },
    author: { type: Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String, default: "BrightSteps Team" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* Notification                                                        */
/* ------------------------------------------------------------------ */
const NotificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, default: "" },
    type: { type: String, default: "info" }, // vaccination, appointment, activity, info
    read: { type: Boolean, default: false },
    link: { type: String, default: "" },
  },
  { timestamps: true },
)

/* ------------------------------------------------------------------ */
/* ChatHistory (AI assistant)                                          */
/* ------------------------------------------------------------------ */
const ChatHistorySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true },
)

export const User = models.User || model("User", UserSchema)
export const Child = models.Child || model("Child", ChildSchema)
export const HealthRecord = models.HealthRecord || model("HealthRecord", HealthRecordSchema)
export const Vaccination = models.Vaccination || model("Vaccination", VaccinationSchema)
export const Activity = models.Activity || model("Activity", ActivitySchema)
export const GrowthRecord = models.GrowthRecord || model("GrowthRecord", GrowthRecordSchema)
export const Milestone = models.Milestone || model("Milestone", MilestoneSchema)
export const CommunityPost = models.CommunityPost || model("CommunityPost", CommunityPostSchema)
export const Comment = models.Comment || model("Comment", CommentSchema)
export const Appointment = models.Appointment || model("Appointment", AppointmentSchema)
export const Booking = models.Booking || model("Booking", BookingSchema)
export const Resource = models.Resource || model("Resource", ResourceSchema)
export const Notification = models.Notification || model("Notification", NotificationSchema)
export const ChatHistory = models.ChatHistory || model("ChatHistory", ChatHistorySchema)

export type { mongoose }
