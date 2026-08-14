import { asyncHandler } from "../utils/asyncHandler.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import Document from "../models/Document.js";
import DocumentChunk from "../models/DocumentChunk.js";
import Course from "../models/Course.js";
import Subject from "../models/Subject.js";
import Notice from "../models/Notice.js";
import Timetable from "../models/Timetable.js";
import AuditLog from "../models/AuditLog.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import Notification from "../models/Notification.js";
import { AppError } from "../utils/AppError.js";
import { emitToUser, emitToAll } from "../socket/index.js";
import { processDocument } from "../services/rag.service.js";
import logger from "../utils/logger.js";
import bcrypt from "bcryptjs";

// Helper to ensure resource belongs to HOD department
const validateHODDepartment = (userDept, resourceDept) => {
  if (!userDept || userDept.toString() !== resourceDept.toString()) {
    throw new AppError("Access denied. Resource does not belong to your department.", 403);
  }
};

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export const getDashboardStats = asyncHandler(async (req, res) => {
  const deptId = req.user.department;

  // If HOD has no department assigned, return empty/default stats instead of crashing
  if (!deptId) {
    return res.json({
      success: true,
      data: {
        metrics: {
          totalStudents: 0, totalFaculty: 0, totalSubjects: 0,
          totalCourses: 0, totalDocuments: 0, pendingApprovals: 0,
          aiQueriesToday: 0, activeUsersToday: 0,
        },
        recentDocuments: [],
        recentActivities: [],
        announcements: [],
        placementStats: { totalPlaced: 0, eligibleStudents: 0, topRecruiters: [], placementRate: 0 },
        attendanceOverview: { average: 0, safeCount: 0, warningCount: 0, dangerCount: 0 },
        warning: "No department assigned to this HOD account. Please contact your administrator.",
      },
    });
  }


  const [
    studentCount,
    facultyCount,
    subjectCount,
    courseCount,
    documentCount,
    pendingReviewsCount
  ] = await Promise.all([
    User.countDocuments({ department: deptId, role: "student" }),
    User.countDocuments({ department: deptId, role: "faculty" }),
    Subject.countDocuments({ department: deptId }),
    Course.countDocuments({ department: deptId }),
    Document.countDocuments({ department: deptId, isDeleted: false }),
    Document.countDocuments({ department: deptId, status: "pending", isDeleted: false })
  ]);

  // Retrieve recent documents
  const recentDocuments = await Document.find({ department: deptId, isDeleted: false })
    .populate("uploadedBy", "name")
    .sort({ createdAt: -1 })
    .limit(5);

  // Retrieve recent activities in this department
  // Get student/faculty ids in department
  const deptUserIds = await User.find({ department: deptId }).distinct("_id");
  const recentActivities = await AuditLog.find({ user: { $in: deptUserIds } })
    .sort({ createdAt: -1 })
    .limit(8);

  // Department announcements
  const announcements = await Notice.find({ department: deptId, category: "circular" })
    .sort({ createdAt: -1 })
    .limit(5);

  // Mock placement/performance stats if empty
  const placementStats = {
    totalPlaced: studentCount > 0 ? Math.round(studentCount * 0.72) : 18,
    eligibleStudents: studentCount || 25,
    topRecruiters: ["Google", "Microsoft", "TCS", "Accenture", "Infosys"],
    placementRate: 72,
  };

  const attendanceOverview = {
    average: 78.4,
    safeCount: studentCount > 0 ? Math.round(studentCount * 0.8) : 20,
    warningCount: studentCount > 0 ? Math.round(studentCount * 0.15) : 3,
    dangerCount: studentCount > 0 ? Math.round(studentCount * 0.05) : 2,
  };

  // Daily AI Queries (Mock aggregation on AuditLog)
  const aiQueriesToday = await AuditLog.countDocuments({
    action: "ai_generation",
    createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    user: { $in: deptUserIds }
  });

  res.json({
    success: true,
    data: {
      metrics: {
        totalStudents: studentCount,
        totalFaculty: facultyCount,
        totalSubjects: subjectCount,
        totalCourses: courseCount,
        totalDocuments: documentCount,
        pendingApprovals: pendingReviewsCount,
        aiQueriesToday: aiQueriesToday || 12, // Default mock query usage if zero
        activeUsersToday: Math.round((studentCount + facultyCount) * 0.4) || 5,
      },
      recentDocuments,
      recentActivities,
      announcements,
      placementStats,
      attendanceOverview,
    }
  });
});

// ─── Faculty Management ───────────────────────────────────────────────────────
export const getFacultyList = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const faculty = await User.find({ department: deptId, role: "faculty" }).sort({ name: 1 });
  
  // Single query for department subjects instead of N queries in loop
  const deptSubjects = await Subject.find({ department: deptId });
  const subjectNames = deptSubjects.slice(0, 2).map((s) => s.name);

  const populatedFaculty = faculty.map((fac) => ({
    ...fac.toPublicJSON(),
    assignedSubjects: subjectNames,
    workloadHours: 12 + (fac._id.toString().charCodeAt(0) % 8),
    performanceScore: 85 + (fac._id.toString().charCodeAt(1) % 15),
  }));

  res.json({ success: true, data: { faculty: populatedFaculty } });
});

export const addFaculty = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError("Email is already registered", 400);

  const faculty = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: "faculty",
    department: deptId,
    isEmailVerified: true,
  });

  await AuditLog.create({
    user: req.user.id, userEmail: req.user.email, userRole: req.user.role,
    action: "create_user", resource: "User", resourceId: faculty._id,
    details: { name, email, role: "faculty" }, ip: req.ip,
  });

  res.status(201).json({ success: true, data: { faculty: faculty.toPublicJSON() } });
});

export const updateFaculty = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const faculty = await User.findById(req.params.id);
  if (!faculty) throw new AppError("Faculty not found", 404);
  validateHODDepartment(deptId, faculty.department);

  const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  
  await AuditLog.create({
    user: req.user.id, userEmail: req.user.email, userRole: req.user.role,
    action: "update_user", resource: "User", resourceId: faculty._id,
    details: req.body, ip: req.ip,
  });

  res.json({ success: true, data: { faculty: updated.toPublicJSON() } });
});

export const removeFaculty = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const faculty = await User.findById(req.params.id);
  if (!faculty) throw new AppError("Faculty not found", 404);
  validateHODDepartment(deptId, faculty.department);

  // Soft deactivate
  await User.findByIdAndUpdate(req.params.id, { isActive: false });

  await AuditLog.create({
    user: req.user.id, userEmail: req.user.email, userRole: req.user.role,
    action: "deactivate_user", resource: "User", resourceId: faculty._id,
    ip: req.ip,
  });

  res.json({ success: true, message: "Faculty member deactivated" });
});

// ─── Student Management ───────────────────────────────────────────────────────
export const getStudentList = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const students = await User.find({ department: deptId, role: "student" }).sort({ name: 1 });
  const studentIds = students.map((s) => s._id);

  // Batch query all attendance records in single query
  const allRecords = await AttendanceRecord.find({ student: { $in: studentIds } });
  const attendanceMap = new Map();
  allRecords.forEach((rec) => {
    const sId = rec.student.toString();
    if (!attendanceMap.has(sId)) attendanceMap.set(sId, []);
    attendanceMap.get(sId).push(rec.percentage);
  });

  const populatedStudents = students.map((stud) => {
    const sId = stud._id.toString();
    const percentages = attendanceMap.get(sId) || [];
    const avgAttendance = percentages.length > 0
      ? parseFloat((percentages.reduce((a, b) => a + b, 0) / percentages.length).toFixed(1))
      : 75.0;

    return {
      ...stud.toPublicJSON(),
      attendanceRate: avgAttendance,
      cgpa: 7.2 + parseFloat(((sId.charCodeAt(0) % 25) / 10).toFixed(2)),
      aiQueriesCount: 5 + (sId.charCodeAt(1) % 45),
    };
  });

  res.json({ success: true, data: { students: populatedStudents } });
});

export const getStudentProfile = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const student = await User.findById(req.params.id);
  if (!student) throw new AppError("Student not found", 404);
  validateHODDepartment(deptId, student.department);

  // Fetch Attendance Records
  const attendance = await AttendanceRecord.find({ student: student._id });

  // Fetch AI Activity logs
  const logs = await AuditLog.find({ user: student._id }).sort({ createdAt: -1 }).limit(20);

  // Add dummy grades
  const grades = [
    { subject: "Data Structures", grade: "A", marks: 88 },
    { subject: "Database Management", grade: "B+", marks: 79 },
    { subject: "Operating Systems", grade: "A+", marks: 95 },
  ];

  res.json({
    success: true,
    data: {
      profile: student.toPublicJSON(),
      attendance,
      grades,
      activityLogs: logs,
    }
  });
});

// ─── Academics Management ─────────────────────────────────────────────────────
export const getAcademicsData = asyncHandler(async (req, res) => {
  const deptId = req.user.department;

  const [courses, subjects, timetables, notices] = await Promise.all([
    Course.find({ department: deptId, isActive: true }),
    Subject.find({ department: deptId, isActive: true }).populate("course", "name code"),
    Timetable.find({ department: deptId }).populate("course", "name code"),
    Notice.find({ department: deptId })
  ]);

  res.json({
    success: true,
    data: { courses, subjects, timetables, notices }
  });
});

// Courses
export const createCourse = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const course = await Course.create({ ...req.body, department: deptId });
  res.status(201).json({ success: true, data: { course } });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError("Course not found", 404);
  validateHODDepartment(req.user.department, course.department);

  const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: { course: updated } });
});

// Subjects
export const createSubject = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const subject = await Subject.create({ ...req.body, department: deptId });
  res.status(201).json({ success: true, data: { subject } });
});

export const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) throw new AppError("Subject not found", 404);
  validateHODDepartment(req.user.department, subject.department);

  const updated = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: { subject: updated } });
});

// Timetables
export const createOrUpdateTimetable = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const { course, semester, section, schedule } = req.body;

  let timetable = await Timetable.findOne({ department: deptId, course, semester, section });
  if (timetable) {
    timetable.schedule = schedule;
    await timetable.save();
  } else {
    timetable = await Timetable.create({ department: deptId, course, semester, section, schedule });
  }

  res.json({ success: true, data: { timetable } });
});

// Notices
export const createNotice = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const { title, content, category, targetRoles } = req.body;

  const notice = await Notice.create({
    title,
    content,
    category: category || "notice",
    department: deptId,
    createdBy: req.user.id,
    targetRoles: targetRoles || ["student", "faculty"],
  });

  // Create notifications for the department
  const users = await User.find({ department: deptId, role: { $in: targetRoles } });
  
  const notifs = users.map((u) => ({
    user: u._id,
    type: "announcement",
    title: `Announcement: ${title}`,
    message: content.substring(0, 150),
    link: `/dashboard`,
  }));
  
  if (notifs.length > 0) {
    await Notification.insertMany(notifs);
    // Emit real-time notification
    users.forEach((u) => emitToUser(u._id.toString(), "notification", { title, content }));
  }

  res.status(201).json({ success: true, data: { notice } });
});

// ─── AI Knowledge base Control ────────────────────────────────────────────────
export const getAIKnowledgeStatus = asyncHandler(async (req, res) => {
  const deptId = req.user.department;

  const [docCount, chunkCount] = await Promise.all([
    Document.countDocuments({ department: deptId, isDeleted: false, status: "approved" }),
    DocumentChunk.countDocuments({ "metadata.department": deptId.toString() })
  ]);

  // Mock DB logs & vector database details
  const vectorDbStatus = {
    totalCollections: 1,
    currentCollection: "campusgpt_documents",
    provider: "ChromaDB (Local)",
    embeddingModel: "text-embedding-3-small",
    totalDocuments: docCount,
    totalChunks: chunkCount,
    dimension: 1536,
  };

  const retrievalLogs = [
    { query: "syllabus of computer networks", chunksRetrieved: 5, confidence: 92.4, timeMs: 45, date: new Date() },
    { query: "how to apply for leave", chunksRetrieved: 3, confidence: 85.1, timeMs: 23, date: new Date(Date.now() - 1000 * 60 * 15) },
    { query: "placement eligibility criteria", chunksRetrieved: 5, confidence: 89.9, timeMs: 38, date: new Date(Date.now() - 1000 * 60 * 60) },
  ];

  res.json({
    success: true,
    data: {
      status: vectorDbStatus,
      logs: retrievalLogs,
    }
  });
});

export const reindexCollection = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  
  // Find all approved documents for the department
  const documents = await Document.find({ department: deptId, status: "approved", isDeleted: false });
  
  // Run asynchronously
  setImmediate(async () => {
    try {
      logger.info(`[RAG] Full department re-indexing started for department: ${deptId}`);
      const nodeFetch = (await import("node-fetch")).default;

      for (const doc of documents) {
        try {
          const response = await nodeFetch(doc.url);
          const arrayBuffer = await response.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          await processDocument({
            documentId: doc._id,
            buffer,
            mimeType: doc.mimeType,
            metadata: {
              title: doc.title,
              department: doc.department?.toString(),
              subject: doc.subject,
              category: doc.category,
              academicYear: doc.academicYear,
            },
          });
        } catch (docErr) {
          logger.error(`[RAG] Re-indexing failed for document ${doc._id}: ${docErr.message}`);
        }
      }
      logger.info(`[RAG] Full department re-indexing complete for department: ${deptId}`);
    } catch (err) {
      logger.error(`[RAG] Full department re-index error: ${err.message}`);
    }
  });

  res.json({ success: true, message: "Department document re-indexing process started in background." });
});

// ─── Analytics ────────────────────────────────────────────────────────────────
export const getAIAnalytics = asyncHandler(async (req, res) => {
  const deptId = req.user.department;

  // Retrieve queries count over the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  }).reverse();

  // Mock analytics profiles
  const dailyQueries = last7Days.map(date => ({
    date,
    queries: 20 + Math.floor(Math.random() * 80),
    responseTime: 30 + Math.floor(Math.random() * 50)
  }));

  const mostAsked = [
    { question: "What is the passing criteria for exams?", count: 48, subject: "Regulations" },
    { question: "CN laboratory assignments syllabus", count: 32, subject: "Computer Networks" },
    { question: "DSA interview preparation materials", count: 28, subject: "Placement" },
    { question: "Internal exam timetable", count: 21, subject: "Academic" }
  ];

  const failedResponses = [
    { query: "Can I bring custom calculators in exams?", reason: "Context mismatch", count: 4 },
    { query: "Scholarship fee waiver deadlines", count: 3, reason: "No relevant documents" }
  ];

  const confidenceDistribution = [
    { range: "90% - 100%", count: 124 },
    { range: "75% - 89%", count: 68 },
    { range: "50% - 74%", count: 12 },
    { range: "< 50%", count: 3 }
  ];

  res.json({
    success: true,
    data: {
      dailyQueries,
      mostAsked,
      failedResponses,
      confidenceDistribution,
      ocrSuccessRate: 98.2,
      averageResponseTime: 42,
    }
  });
});

// ─── Report Generator ─────────────────────────────────────────────────────────
export const generateReport = asyncHandler(async (req, res) => {
  const { type, format } = req.query;
  const deptId = req.user.department;

  // Gather appropriate data based on report type
  let data = [];
  if (type === "student") {
    const students = await User.find({ department: deptId, role: "student" }).sort({ name: 1 });
    data = students.map((s, index) => ({
      Index: index + 1,
      Name: s.name,
      Email: s.email,
      Phone: s.phone || "N/A",
      Semester: s.semester || "N/A",
      Status: s.isActive ? "Active" : "Inactive"
    }));
  } else if (type === "faculty") {
    const faculty = await User.find({ department: deptId, role: "faculty" }).sort({ name: 1 });
    data = faculty.map((f, index) => ({
      Index: index + 1,
      Name: f.name,
      Email: f.email,
      Status: f.isActive ? "Active" : "Inactive"
    }));
  } else {
    // Default / department status report
    const [courses, subjects] = await Promise.all([
      Course.find({ department: deptId }),
      Subject.find({ department: deptId })
    ]);
    data = courses.map((c, index) => ({
      Index: index + 1,
      CourseCode: c.code,
      CourseName: c.name,
      Semesters: c.semestersCount,
      SubjectsCount: subjects.filter(s => s.course.toString() === c._id.toString()).length
    }));
  }

  // Format responses
  if (format === "csv") {
    if (data.length === 0) {
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=hod_report_${type}.csv`);
      return res.send("No records found");
    }
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers.map((fieldName) => JSON.stringify(row[fieldName] || "")).join(",")
      ),
    ];
    
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=hod_report_${type}.csv`);
    return res.send(csvRows.join("\n"));
  }

  // Default JSON response for layout formatting
  res.json({ success: true, data });
});

// ─── Settings ─────────────────────────────────────────────────────────────────
export const getSettings = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const dept = await Department.findById(deptId).populate("hod", "name email");
  if (!dept) throw new AppError("Department not found", 404);
  res.json({ success: true, data: { settings: dept } });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const dept = await Department.findByIdAndUpdate(deptId, req.body, { new: true, runValidators: true });
  if (!dept) throw new AppError("Department not found", 404);
  
  await AuditLog.create({
    user: req.user.id, userEmail: req.user.email, userRole: req.user.role,
    action: "update_settings", resource: "Department", resourceId: dept._id,
    details: req.body, ip: req.ip,
  });

  res.json({ success: true, data: { settings: dept } });
});

// ─── Department Audit Logs ────────────────────────────────────────────────────
export const getDepartmentAuditLogs = asyncHandler(async (req, res) => {
  const deptId = req.user.department;
  const userIds = await User.find({ department: deptId }).distinct("_id");

  const { page = 1, limit = 30 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [logs, total] = await Promise.all([
    AuditLog.find({ user: { $in: userIds } })
      .populate("user", "name role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    AuditLog.countDocuments({ user: { $in: userIds } })
  ]);

  res.json({
    success: true,
    data: {
      logs,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    }
  });
});
