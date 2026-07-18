import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import User from "../models/User.js";

async function setupAdmins() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/campusgpt");
  
  await User.deleteMany({ email: { $in: ["admin@campus.edu", "superadmin@campus.edu"] } });

  const admin = await User.create({
    name: "University Admin",
    email: "admin@campus.edu",
    password: "password123",
    role: "admin",
    isEmailVerified: true,
    isActive: true,
  });

  const superAdmin = await User.create({
    name: "Super System Administrator",
    email: "superadmin@campus.edu",
    password: "password123",
    role: "super_admin",
    isEmailVerified: true,
    isActive: true,
  });

  console.log("Admin account created:", admin.email, "password123");
  console.log("Super Admin account created:", superAdmin.email, "password123");
  process.exit(0);
}

setupAdmins().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
