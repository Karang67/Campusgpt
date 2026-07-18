import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const sessionSchema = new mongoose.Schema({
  token: { type: String, required: true },
  device: String,
  ip: String,
  userAgent: String,
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "faculty", "hod", "admin", "super_admin"],
      default: "student",
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    rollNumber: { type: String, trim: true },
    employeeId: { type: String, trim: true },
    phone: { type: String, trim: true },
    avatar: { type: String },
    semester: { type: Number, min: 1, max: 10 },
    batch: { type: String },

    // Email verification
    isEmailVerified: { type: Boolean, default: true },
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },

    // Account status
    isActive: { type: Boolean, default: true },
    isLocked: { type: Boolean, default: false },
    lockUntil: { type: Date },
    failedLoginAttempts: { type: Number, default: 0, select: false },

    // Auth
    refreshTokens: { type: [String], select: false },
    sessions: { type: [sessionSchema], select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpiry: { type: Date, select: false },
    passwordChangedAt: { type: Date },

    // Preferences
    preferences: {
      theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
      language: { type: String, default: "en" },
      notifications: {
        email: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
      },
    },

    // Timestamps
    lastLogin: { type: Date },
    lastActive: { type: Date },
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────

userSchema.index({ role: 1 });
userSchema.index({ department: 1 });

// ─── Pre-save hooks ───────────────────────────────────────────────────────────

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordChangedAt = new Date();
});

// ─── Instance methods ─────────────────────────────────────────────────────────

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.isAccountLocked = function () {
  if (!this.isLocked) return false;
  if (this.lockUntil && this.lockUntil < new Date()) {
    this.isLocked = false;
    this.failedLoginAttempts = 0;
    this.lockUntil = undefined;
    this.save();
    return false;
  }
  return true;
};

userSchema.methods.incrementFailedAttempts = async function () {
  this.failedLoginAttempts += 1;
  if (this.failedLoginAttempts >= 5) {
    this.isLocked = true;
    this.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 min lock
  }
  await this.save();
};

userSchema.methods.resetFailedAttempts = async function () {
  this.failedLoginAttempts = 0;
  this.isLocked = false;
  this.lockUntil = undefined;
  await this.save();
};

userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokens;
  delete obj.sessions;
  delete obj.otp;
  delete obj.otpExpiry;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpiry;
  delete obj.failedLoginAttempts;
  return obj;
};

const User = mongoose.model("User", userSchema);
export default User;
