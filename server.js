const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Admin password
const ADMIN_PASSWORD = 'likhi';

// Simple session storage for authenticated users
const sessions = new Set();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Auth middleware for protected routes
const requireAuth = (req, res, next) => {
    const token = req.headers.authorization;
    if (!token || !sessions.has(token)) {
        return res.status(401).json({ success: false, error: 'Unauthorized. Please login.' });
    }
    next();
};

// Create data directory if it doesn't exist
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Storage for attendance records (in production, use a database)
const attendanceFile = path.join(dataDir, 'attendance.json');
const employeesFile = path.join(dataDir, 'employees.json');

// Initialize with actual student data from 4th Sem AI&DS
const defaultStudents = [
    { id: 1, usn: '1SV24AD002', name: 'ABRAR AHAMED', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 2, usn: '1SV24AD003', name: 'AKASH', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 3, usn: '1SV24AD004', name: 'ANANYA.S', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 4, usn: '1SV24AD005', name: 'ANUSHA A', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 5, usn: '1SV24AD006', name: 'ASMA BANU', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 6, usn: '1SV24AD007', name: 'AYESHA FATHIMA', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 7, usn: '1SV24AD008', name: 'CHANDAN R', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 8, usn: '1SV24AD009', name: 'CHANDANA BADIGER', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 9, usn: '1SV24AD010', name: 'CHANDRAKANTH PATIL', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 10, usn: '1SV24AD012', name: 'DEEPASHREE', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 11, usn: '1SV24AD013', name: 'DEEPTHI PATEL H.N', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 12, usn: '1SV24AD014', name: 'GOURI ANIL VANARASE', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 13, usn: '1SV24AD015', name: 'HARSHITHA S', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 14, usn: '1SV24AD016', name: 'HEMA N.R.', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 15, usn: '1SV24AD017', name: 'HEMA NAIKAL', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 16, usn: '1SV24AD018', name: 'ISHWARIYA S', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 17, usn: '1SV24AD019', name: 'JEEVAN S P', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 18, usn: '1SV24AD020', name: 'K SAVITHA IHOLE', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 19, usn: '1SV24AD022', name: 'KOMALA S K', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 20, usn: '1SV24AD023', name: 'KRUTIKA PUJER', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 21, usn: '1SV24AD024', name: 'KUSUMA B.J', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 22, usn: '1SV24AD025', name: 'KUSUMITHA S', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 23, usn: '1SV24AD026', name: 'LIKHITH HP', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 24, usn: '1SV24AD027', name: 'LIKITHA. C', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 25, usn: '1SV24AD028', name: 'LOHITH M', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 26, usn: '1SV24AD029', name: 'MANUPRIYA.K.V', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 27, usn: '1SV24AD030', name: 'MOHITH GOWDA', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 28, usn: '1SV24AD031', name: 'NAGARAJ C K', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 29, usn: '1SV24AD032', name: 'NAGARJUNA N', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 30, usn: '1SV24AD033', name: 'NIDA IRAM', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 31, usn: '1SV24AD034', name: 'NISCHITHA M N', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 32, usn: '1SV24AD035', name: 'NUBIYA FATHIMA', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 33, usn: '1SV24AD036', name: 'PALLAVI D Y', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 34, usn: '1SV24AD037', name: 'PANDHARINATH', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 35, usn: '1SV24AD038', name: 'PAVITHRA', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 36, usn: '1SV24AD039', name: 'POOJITHA.B', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 37, usn: '1SV24AD040', name: 'PRASHANTH.B', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 38, usn: '1SV24AD041', name: 'PRATHIMA.K', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 39, usn: '1SV24AD042', name: 'PREETAM RATHOD', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 40, usn: '1SV24AD043', name: 'RAMYA N L', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 41, usn: '1SV24AD044', name: 'ROHAN S THIRLAPUR', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 42, usn: '1SV24AD045', name: 'S VRUSHANK', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 43, usn: '1SV24AD046', name: 'SANIYA M', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 44, usn: '1SV24AD047', name: 'SANJANA K T', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 45, usn: '1SV24AD048', name: 'SHARATH.S', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 46, usn: '1SV24AD049', name: 'SHREENISHA . S', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 47, usn: '1SV24AD050', name: 'SIDDARTH S', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 48, usn: '1SV24AD051', name: 'SRIVATSA BHARAT KULKARNI', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 49, usn: '1SV24AD052', name: 'SUJITH R KUMBAR', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 50, usn: '1SV24AD053', name: 'SWATHI.M', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 51, usn: '1SV24AD054', name: 'TAJMIN HALAGERI', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 52, usn: '1SV24AD055', name: 'TANIYA', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 53, usn: '1SV24AD056', name: 'THEJAS .K G', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 54, usn: '1SV24AD057', name: 'VAISHALI GOUDAR', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 55, usn: '1SV24AD058', name: 'VIKAS BALAJI', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 56, usn: '1SV24AD059', name: 'VIRUPAKSHI S SAVANUR', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 57, usn: '1SV24AD060', name: 'YASHASWINI V N', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 58, usn: '1SV24AD400', name: 'AJAY KULAKARNI', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 59, usn: '1SV24AD401', name: 'ASHRAF ALI', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 60, usn: '1SV24AD402', name: 'KUSHALA B R', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 61, usn: '1SV24AD403', name: 'SHASHANK MUDANNANAVAR', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 62, usn: '1SV24AD404', name: 'VIRESH MALLAPPA BANAKAR', department: 'AI&DS', semester: 4, faceDescriptor: null },
    { id: 63, usn: '1SV24AD065', name: 'TEST STUDENT', department: 'AI&DS', semester: 4, faceDescriptor: null }
];

// Initialize data files if they don't exist
if (!fs.existsSync(attendanceFile)) {
    fs.writeFileSync(attendanceFile, JSON.stringify([]));
}
if (!fs.existsSync(employeesFile)) {
    fs.writeFileSync(employeesFile, JSON.stringify(defaultStudents));
}

// Multer configuration for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadsDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Only images are allowed'));
    }
});

// Helper functions
function readJSONFile(filePath) {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
}

function writeJSONFile(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

function getTimestamp() {
    return new Date().toISOString();
}

// API Routes

// Get all students/employees
app.get('/api/students', (req, res) => {
    try {
        const students = readJSONFile(employeesFile);
        res.json({ success: true, data: students });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all employees (alias for students)
app.get('/api/employees', (req, res) => {
    try {
        const students = readJSONFile(employeesFile);
        res.json({ success: true, data: students });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Add new student
app.post('/api/students', (req, res) => {
    try {
        const { usn, name, department, semester } = req.body;
        if (!usn || !name) {
            return res.status(400).json({ success: false, error: 'USN and name are required' });
        }
        
        const students = readJSONFile(employeesFile);
        const newId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
        const newStudent = {
            id: newId,
            usn: usn || `TEMP${newId}`,
            name,
            department: department || 'AI&DS',
            semester: semester || 4,
            faceDescriptor: null
        };
        
        students.push(newStudent);
        writeJSONFile(employeesFile, students);
        
        res.status(201).json({ success: true, data: newStudent });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update student face descriptor
app.put('/api/students/:id/face-descriptor', upload.single('faceImage'), (req, res) => {
    try {
        const studentId = parseInt(req.params.id);
        const { faceDescriptor } = req.body;
        
        if (!faceDescriptor) {
            return res.status(400).json({ success: false, error: 'Face descriptor is required' });
        }
        
        const students = readJSONFile(employeesFile);
        const studentIndex = students.findIndex(s => s.id === studentId);
        
        if (studentIndex === -1) {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }
        
        students[studentIndex].faceDescriptor = JSON.parse(faceDescriptor);
        students[studentIndex].faceImage = req.file ? req.file.filename : null;
        
        writeJSONFile(employeesFile, students);
        
        res.json({ success: true, message: 'Face descriptor updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete student face descriptor (clear registration)
app.delete('/api/students/:id/face-descriptor', (req, res) => {
    try {
        const studentId = parseInt(req.params.id);
        const students = readJSONFile(employeesFile);
        const studentIndex = students.findIndex(s => s.id === studentId);
        
        if (studentIndex === -1) {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }
        
        if (!students[studentIndex].faceDescriptor) {
            return res.status(400).json({ success: false, error: 'No face descriptor registered' });
        }
        
        const studentName = students[studentIndex].name;
        students[studentIndex].faceDescriptor = null;
        students[studentIndex].faceImage = null;
        
        writeJSONFile(employeesFile, students);
        
        res.json({ 
            success: true, 
            message: `Face descriptor deleted for ${studentName}` 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Mark attendance by text (manual entry or text search)
app.post('/api/attendance/mark', (req, res) => {
    try {
        const { studentId, usn, type = 'manual' } = req.body;
        
        if (!studentId && !usn) {
            return res.status(400).json({ success: false, error: 'Student ID or USN is required' });
        }
        
        const students = readJSONFile(employeesFile);
        let student;
        
        if (usn) {
            student = students.find(s => s.usn.toLowerCase() === usn.toLowerCase());
        } else {
            student = students.find(s => s.id === parseInt(studentId));
        }
        
        if (!student) {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }
        
        const attendance = readJSONFile(attendanceFile);
        const today = getTodayDate();
        
        // Check if already marked today
        const existingRecord = attendance.find(
            a => a.studentId === student.id && a.date === today
        );
        
        if (existingRecord) {
            return res.status(400).json({ 
                success: false, 
                error: 'Attendance already marked for today',
                data: existingRecord 
            });
        }
        
        const newRecord = {
            id: attendance.length + 1,
            studentId: student.id,
            usn: student.usn,
            studentName: student.name,
            department: student.department,
            semester: student.semester,
            date: today,
            checkIn: getTimestamp(),
            checkOut: null,
            type: type // 'manual', 'facial', 'text_search'
        };
        
        attendance.push(newRecord);
        writeJSONFile(attendanceFile, attendance);
        
        res.status(201).json({ success: true, data: newRecord });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Mark attendance by facial recognition
app.post('/api/attendance/facial', upload.single('image'), (req, res) => {
    try {
        const { matchedStudentId, confidence, usn } = req.body;
        
        if (!matchedStudentId && !usn) {
            return res.status(400).json({ success: false, error: 'Matched student ID or USN is required' });
        }
        
        const students = readJSONFile(employeesFile);
        let student;
        
        if (usn) {
            student = students.find(s => s.usn.toLowerCase() === usn.toLowerCase());
        } else {
            student = students.find(s => s.id === parseInt(matchedStudentId));
        }
        
        if (!student) {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }
        
        const attendance = readJSONFile(attendanceFile);
        const today = getTodayDate();
        
        // Check if already marked today
        const existingRecord = attendance.find(
            a => a.studentId === student.id && a.date === today
        );
        
        if (existingRecord) {
            return res.status(400).json({ 
                success: false, 
                error: 'Attendance already marked for today',
                data: existingRecord 
            });
        }
        
        const newRecord = {
            id: attendance.length + 1,
            studentId: student.id,
            usn: student.usn,
            studentName: student.name,
            department: student.department,
            semester: student.semester,
            date: today,
            checkIn: getTimestamp(),
            checkOut: null,
            type: 'facial',
            confidence: parseFloat(confidence) || 0,
            capturedImage: req.file ? req.file.filename : null
        };
        
        attendance.push(newRecord);
        writeJSONFile(attendanceFile, attendance);
        
        res.status(201).json({ success: true, data: newRecord });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Check out
app.put('/api/attendance/:id/checkout', (req, res) => {
    try {
        const attendanceId = parseInt(req.params.id);
        const attendance = readJSONFile(attendanceFile);
        
        const recordIndex = attendance.findIndex(a => a.id === attendanceId);
        
        if (recordIndex === -1) {
            return res.status(404).json({ success: false, error: 'Attendance record not found' });
        }
        
        attendance[recordIndex].checkOut = getTimestamp();
        writeJSONFile(attendanceFile, attendance);
        
        res.json({ success: true, data: attendance[recordIndex] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete attendance record
app.delete('/api/attendance/:id', (req, res) => {
    try {
        const attendanceId = parseInt(req.params.id);
        const attendance = readJSONFile(attendanceFile);
        
        const recordIndex = attendance.findIndex(a => a.id === attendanceId);
        
        if (recordIndex === -1) {
            return res.status(404).json({ success: false, error: 'Attendance record not found' });
        }
        
        const deletedRecord = attendance[recordIndex];
        attendance.splice(recordIndex, 1);
        
        // Re-index remaining records
        attendance.forEach((record, index) => {
            record.id = index + 1;
        });
        
        writeJSONFile(attendanceFile, attendance);
        
        res.json({ 
            success: true, 
            message: 'Attendance record deleted successfully',
            data: deletedRecord 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get attendance records
app.get('/api/attendance', (req, res) => {
    try {
        const { date, studentId, usn, department, page = 1, limit = 50 } = req.query;
        let attendance = readJSONFile(attendanceFile);
        
        // Filter by date
        if (date) {
            attendance = attendance.filter(a => a.date === date);
        }
        
        // Filter by student ID
        if (studentId) {
            attendance = attendance.filter(a => a.studentId === parseInt(studentId));
        }
        
        // Filter by USN
        if (usn) {
            attendance = attendance.filter(a => a.usn.toLowerCase() === usn.toLowerCase());
        }
        
        // Filter by department
        if (department) {
            attendance = attendance.filter(a => a.department.toLowerCase() === department.toLowerCase());
        }
        
        // Sort by date descending (most recent first)
        attendance.sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn));
        
        // Pagination
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const paginatedAttendance = attendance.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            data: paginatedAttendance,
            pagination: {
                total: attendance.length,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(attendance.length / parseInt(limit))
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get today's attendance summary
app.get('/api/attendance/summary/today', (req, res) => {
    try {
        const today = getTodayDate();
        const attendance = readJSONFile(attendanceFile);
        const students = readJSONFile(employeesFile);
        
        const todayAttendance = attendance.filter(a => a.date === today);
        const presentStudents = [...new Set(todayAttendance.map(a => a.studentId))];
        const absentStudents = students.filter(s => !presentStudents.includes(s.id));
        
        res.json({
            success: true,
            data: {
                date: today,
                totalStudents: students.length,
                present: presentStudents.length,
                absent: absentStudents.length,
                presentRecords: todayAttendance,
                absentStudents: absentStudents
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get attendance report by date range
app.get('/api/attendance/report', (req, res) => {
    try {
        const { startDate, endDate, studentId, usn } = req.query;
        let attendance = readJSONFile(attendanceFile);
        
        if (startDate && endDate) {
            attendance = attendance.filter(a => a.date >= startDate && a.date <= endDate);
        }
        
        if (studentId) {
            attendance = attendance.filter(a => a.studentId === parseInt(studentId));
        }
        
        if (usn) {
            attendance = attendance.filter(a => a.usn.toLowerCase() === usn.toLowerCase());
        }
        
        // Generate report
        const report = {};
        attendance.forEach(record => {
            if (!report[record.studentId]) {
                report[record.studentId] = {
                    studentId: record.studentId,
                    usn: record.usn,
                    studentName: record.studentName,
                    department: record.department,
                    semester: record.semester,
                    totalDays: 0,
                    presentDays: 0,
                    records: []
                };
            }
            report[record.studentId].totalDays++;
            report[record.studentId].presentDays++;
            report[record.studentId].records.push(record);
        });
        
        res.json({
            success: true,
            data: Object.values(report)
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Search student by name, USN, or department (text-based attendance)
app.get('/api/students/search', (req, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.status(400).json({ success: false, error: 'Search query is required' });
        }
        
        const students = readJSONFile(employeesFile);
        const results = students.filter(s => 
            s.name.toLowerCase().includes(query.toLowerCase()) ||
            s.usn.toLowerCase().includes(query.toLowerCase()) ||
            s.department.toLowerCase().includes(query.toLowerCase()) ||
            s.semester.toString().includes(query)
        );
        
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get student by ID
app.get('/api/students/:id', (req, res) => {
    try {
        const studentId = parseInt(req.params.id);
        const students = readJSONFile(employeesFile);
        const student = students.find(s => s.id === studentId);
        
        if (!student) {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }
        
        res.json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get student by USN
app.get('/api/students/usn/:usn', (req, res) => {
    try {
        const usn = req.params.usn.toLowerCase();
        const students = readJSONFile(employeesFile);
        const student = students.find(s => s.usn.toLowerCase() === usn);
        
        if (!student) {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }
        
        res.json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete student (protected - requires admin)
app.delete('/api/students/:id', requireAuth, (req, res) => {
    try {
        const studentId = parseInt(req.params.id);
        const students = readJSONFile(employeesFile);
        const studentIndex = students.findIndex(s => s.id === studentId);
        
        if (studentIndex === -1) {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }
        
        // Delete associated face image if exists
        if (students[studentIndex].faceImage) {
            const imagePath = path.join(__dirname, 'uploads', students[studentIndex].faceImage);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }
        
        const deletedStudent = students[studentIndex];
        students.splice(studentIndex, 1);
        
        // Re-index remaining students
        students.forEach((student, index) => {
            student.id = index + 1;
        });
        
        writeJSONFile(employeesFile, students);
        
        res.json({ 
            success: true, 
            message: `Student "${deletedStudent.name}" deleted successfully`,
            data: deletedStudent 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Auth Routes
// Login
app.post('/api/auth/login', (req, res) => {
    try {
        const { password } = req.body;
        
        if (!password) {
            return res.status(400).json({ success: false, error: 'Password is required' });
        }
        
        if (password === ADMIN_PASSWORD) {
            // Generate a simple token
            const token = 'admin_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessions.add(token);
            
            res.json({ 
                success: true, 
                token,
                message: 'Login successful'
            });
        } else {
            res.status(401).json({ 
                success: false, 
                error: 'Invalid password'
            });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Logout
app.post('/api/auth/logout', requireAuth, (req, res) => {
    const token = req.headers.authorization;
    sessions.delete(token);
    res.json({ success: true, message: 'Logged out successfully' });
});

// Verify token
app.get('/api/auth/verify', requireAuth, (req, res) => {
    res.json({ success: true, message: 'Authenticated' });
});

// Serve uploaded images
app.get('/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'uploads', filename);
    
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ success: false, error: 'Image not found' });
    }
    
    res.sendFile(filePath);
});

// Serve the main application for any unmatched routes
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 AI Attendance Assistant Server running on http://localhost:${PORT}`);
    console.log(`📚 Department: AI&DS, Semester: 4`);
    console.log(`👥 Total Students: ${defaultStudents.length}`);
    console.log(`📁 Data directory: ${dataDir}`);
    console.log(`📁 Uploads directory: ${path.join(__dirname, 'uploads')}`);
});