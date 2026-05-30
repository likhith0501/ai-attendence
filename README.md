# AI Attendance Assistant

A modern, AI-powered attendance management system for educational institutions with facial recognition and text-based attendance capabilities.

## Features

### 🎯 Core Features
- **Facial Recognition Attendance**: Automatically detect and recognize faces to mark attendance
- **Text-Based Attendance**: Search and mark attendance using USN, name, or student ID
- **Real-time Dashboard**: Live statistics showing present/absent students
- **Attendance Records**: View, filter, and export attendance data
- **Student Management**: Complete student database with search functionality

### 📊 Attendance Types
- **Facial Recognition**: AI-powered face detection and recognition
- **Manual Entry**: Direct attendance marking by selecting students
- **Quick Mark**: Fast attendance using USN lookup

### 🎨 User Interface
- Modern, responsive design
- Tab-based navigation
- Real-time notifications
- Export to CSV functionality

## Tech Stack

- **Backend**: Node.js, Express.js 5.x
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **AI/ML**: face-api.js for facial recognition
- **Storage**: JSON-based file storage (easily upgradable to database)

## Database

The application comes pre-loaded with 62 students from **4th Semester AI&DS Department**:

| USN Range | Students |
|-----------|----------|
| 1SV24AD002 - 1SV24AD060 | 57 students |
| 1SV24AD400 - 1SV24AD404 | 5 students |

## Installation

1. **Clone or download the repository**
   ```bash
   cd attendence
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

## API Endpoints

### Students
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `GET /api/students/usn/:usn` - Get student by USN
- `GET /api/students/search?query=...` - Search students
- `POST /api/students` - Add new student
- `PUT /api/students/:id/face-descriptor` - Register face descriptor

### Attendance
- `POST /api/attendance/mark` - Mark attendance (manual/text)
- `POST /api/attendance/facial` - Mark attendance (facial recognition)
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/summary/today` - Get today's summary
- `GET /api/attendance/report` - Get attendance report
- `PUT /api/attendance/:id/checkout` - Check out student

## Usage Guide

### 📝 Step 1: Register Student Faces (First Time Setup)
Before using facial recognition, students must register their faces:

1. Click on **"Register Face"** tab
2. Select your name from the dropdown menu
3. Click **"Start Camera"** to enable your webcam
4. Position your face clearly in front of the camera
5. Click **"Capture Face"** to register your face
6. Once registered, you can use facial recognition for attendance

> **Note:** The system shows registration progress. All 62 students should register their faces for full functionality.

### 📷 Step 2: Facial Recognition Attendance
After face registration:

1. Click on **"Facial Recognition"** tab
2. Click **"Start Camera"** to enable webcam
3. Position face in front of camera
4. System will detect and recognize the face (shows name if matched)
5. Click **"Capture & Mark Attendance"** to record

### Text-Based Attendance
1. Click on "Text Attendance" tab
2. Search by USN, name, or ID
3. Select student from search results
4. Click "Mark Attendance"

### Quick Mark by USN
1. Enter USN in the "Quick Mark" field
2. Press Enter or click "Mark Present"

### View Attendance Records
1. Click on "Attendance Records" tab
2. Filter by date or attendance type
3. View paginated records
4. Export to CSV if needed

### Student List
1. Click on "Student List" tab
2. View all students with present/absent status
3. Search students by name or USN

## Data Storage

- **Student Data**: `data/employees.json`
- **Attendance Records**: `data/attendance.json`
- **Uploaded Images**: `uploads/` directory

## Customization

### Adding New Students
Students can be added via the API or by directly editing `data/employees.json`:

```json
{
  "id": 63,
  "usn": "1SV24AD061",
  "name": "New Student Name",
  "department": "AI&DS",
  "semester": 4,
  "faceDescriptor": null
}
```

### Registering Face Descriptors
To enable facial recognition for a student:
1. Capture multiple face images
2. Generate face descriptors using face-api.js
3. Store descriptors in the student record

## Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Face registration interface for students
- [ ] Email notifications for absent students
- [ ] Monthly attendance reports
- [ ] SMS integration
- [ ] Mobile app
- [ ] QR code attendance option
- [ ] Geofencing support

## Troubleshooting

### Camera Not Working
- Ensure browser has camera permissions
- Check if another application is using the camera
- Try using HTTPS (some browsers require secure context for camera)

### Facial Recognition Not Matching
- Ensure good lighting conditions
- Face should be clearly visible
- Register face descriptors for accurate matching

### Server Not Starting
- Check if port 3000 is available
- Ensure Node.js is installed (v14 or higher)
- Run `npm install` to install dependencies

## License

ISC

## Credits

Developed for 4th Semester AI&DS Department Attendance Management

---

**Note**: This is a demonstration project. For production use, implement proper database, authentication, and security measures.