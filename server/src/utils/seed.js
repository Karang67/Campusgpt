import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Department from "../models/Department.js";
import Course from "../models/Course.js";
import Subject from "../models/Subject.js";
import Notice from "../models/Notice.js";
import FeatureFlag from "../models/FeatureFlag.js";
import logger from "./logger.js";

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/campusgpt";
    logger.info(`Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    logger.info("Connected to MongoDB.");

    // Clear existing data (optional / safe)
    logger.info("Cleaning existing seed data...");

    // 1. Create Departments
    const deptsToSeed = [
      { name: "Computer Science & Engineering", code: "CS", description: "Department of Computer Science & Software Engineering" },
      { name: "Electrical & Electronics Engineering", code: "EE", description: "Department of Electrical Engineering" },
      { name: "Mechanical Engineering", code: "ME", description: "Department of Mechanical Engineering" },
      { name: "Business Administration", code: "MBA", description: "Department of Management Studies" },
    ];

    const seededDepts = {};
    for (const d of deptsToSeed) {
      let dept = await Department.findOne({ $or: [{ code: d.code }, { name: d.name }] });
      if (!dept) {
        dept = await Department.create(d);
      } else {
        dept.name = d.name;
        dept.code = d.code;
        dept.description = d.description;
        await dept.save();
      }
      seededDepts[d.code] = dept;
    }

    const deptCS = seededDepts["CS"];
    const deptEE = seededDepts["EE"];
    const deptME = seededDepts["ME"];
    const deptMBA = seededDepts["MBA"];

    logger.info("Departments seeded.");

    // 2. Create Users
    const salt = await bcrypt.genSalt(12);
    const defaultPasswordHash = await bcrypt.hash("CampusGPT@123", salt);

    const usersToSeed = [
      {
        name: "Super Admin",
        email: "superadmin@campusgpt.edu",
        password: defaultPasswordHash,
        role: "super_admin",
        isVerified: true,
        department: deptCS._id,
      },
      {
        name: "System Admin",
        email: "admin@campusgpt.edu",
        password: defaultPasswordHash,
        role: "admin",
        isVerified: true,
        department: deptCS._id,
      },
      {
        name: "Dr. Alan Turing (HOD)",
        email: "hod.cs@campusgpt.edu",
        password: defaultPasswordHash,
        role: "hod",
        isVerified: true,
        department: deptCS._id,
      },
      {
        name: "Prof. Grace Hopper",
        email: "faculty.cs@campusgpt.edu",
        password: defaultPasswordHash,
        role: "faculty",
        isVerified: true,
        department: deptCS._id,
      },
      {
        name: "Alex Johnson (Student)",
        email: "student@campusgpt.edu",
        password: defaultPasswordHash,
        role: "student",
        isVerified: true,
        department: deptCS._id,
      },
    ];

    for (const userData of usersToSeed) {
      await User.findOneAndUpdate(
        { email: userData.email },
        userData,
        { upsert: true, new: true }
      );
    }
    logger.info("Users seeded.");

    // Patch any existing users that were registered without a department
    const patchResult = await User.updateMany(
      { $or: [{ department: { $exists: false } }, { department: null }] },
      { $set: { department: deptCS._id, isEmailVerified: true } }
    );
    if (patchResult.modifiedCount > 0) {
      logger.info(`Patched ${patchResult.modifiedCount} user(s) with missing department → CS`);
    }

    // Assign HOD to CS department
    const hodUser = await User.findOne({ email: "hod.cs@campusgpt.edu" });
    if (hodUser) {
      deptCS.hod = hodUser._id;
      await deptCS.save();
    }

    // 3. Create Courses & Subjects
    const courseBTech = await Course.findOneAndUpdate(
      { code: "BTECH-CS" },
      { name: "B.Tech Computer Science", code: "BTECH-CS", department: deptCS._id, durationYears: 4 },
      { upsert: true, new: true }
    );

    const subjectsToSeed = [
      { name: "Data Structures & Algorithms", code: "CS201", department: deptCS._id, course: courseBTech._id, credits: 4, semester: 3 },
      { name: "Artificial Intelligence & Machine Learning", code: "CS401", department: deptCS._id, course: courseBTech._id, credits: 4, semester: 7 },
      { name: "Database Management Systems", code: "CS301", department: deptCS._id, course: courseBTech._id, credits: 4, semester: 5 },
      { name: "Operating Systems", code: "CS302", department: deptCS._id, course: courseBTech._id, credits: 3, semester: 5 },
    ];

    for (const sub of subjectsToSeed) {
      await Subject.findOneAndUpdate(
        { code: sub.code },
        sub,
        { upsert: true, new: true }
      );
    }
    logger.info("Courses & Subjects seeded.");

    // 4. Create Notices & Announcements
    const noticesToSeed = [
      {
        title: "Mid-Term Semester Examination Schedule",
        content: "Mid-term exams for Fall 2026 start on October 10th. All students must check their respective hall tickets.",
        department: deptCS._id,
        category: "exam",
        priority: "high",
        targetRoles: ["student", "faculty"],
        postedBy: hodUser ? hodUser._id : undefined,
      },
      {
        title: "Campus AI Hackathon 2026 Announcement",
        content: "Annual University Hackathon with prizes up to $10,000. Registration opens next Monday.",
        department: deptCS._id,
        category: "event",
        priority: "medium",
        targetRoles: ["student"],
        postedBy: hodUser ? hodUser._id : undefined,
      },
    ];

    for (const notice of noticesToSeed) {
      await Notice.findOneAndUpdate(
        { title: notice.title },
        notice,
        { upsert: true, new: true }
      );
    }
    logger.info("Notices seeded.");

    // 5. Create Default Feature Flags
    const featureFlagsToSeed = [
      { key: "enable_voice_chat", name: "Voice Chat Assistant", enabled: true, targetRoles: ["student", "faculty", "hod", "admin", "super_admin"] },
      { key: "enable_placement_assistant", name: "Placement & Resume Analyzer", enabled: true, targetRoles: ["student"] },
      { key: "enable_rag_pdf_chat", name: "PDF RAG Chat", enabled: true, targetRoles: ["student", "faculty", "hod", "admin", "super_admin"] },
      { key: "enable_study_planner", name: "AI Study Planner", enabled: true, targetRoles: ["student"] },
    ];

    for (const flag of featureFlagsToSeed) {
      await FeatureFlag.findOneAndUpdate(
        { key: flag.key },
        flag,
        { upsert: true, new: true }
      );
    }
    logger.info("Feature Flags seeded.");

    logger.info("---------------------------------------------");
    logger.info("🎉 Seed completed successfully!");
    logger.info("Default Credentials (Password for all: CampusGPT@123):");
    logger.info("- Super Admin: superadmin@campusgpt.edu");
    logger.info("- Admin:       admin@campusgpt.edu");
    logger.info("- HOD:         hod.cs@campusgpt.edu");
    logger.info("- Faculty:     faculty.cs@campusgpt.edu");
    logger.info("- Student:     student@campusgpt.edu");
    logger.info("---------------------------------------------");

    process.exit(0);
  } catch (error) {
    logger.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
};

seedData();
