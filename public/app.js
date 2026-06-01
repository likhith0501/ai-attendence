// AI Attendance Assistant - Main Application JavaScript

// State Management
const state = {
    students: [],
    attendance: [],
    selectedStudent: null,
    currentPage: 1,
    itemsPerPage: 20,
    modelsLoaded: false,
    labeledFaceDescriptors: null,
    faceMatcher: null,
    stream: null,
    detectionInterval: null,
    lastDetectedFace: null,
    registerStream: null,
    registerDetections: [],
    selectedRegisterStudent: null,
    authToken: localStorage.getItem('adminToken') || null,
    isAdmin: false
};

// DOM Elements
const elements = {
    // Tabs
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // Header Stats
    totalStudents: document.getElementById('totalStudents'),
    presentToday: document.getElementById('presentToday'),
    absentToday: document.getElementById('absentToday'),
    
    // Registration
    registerStudent: document.getElementById('registerStudent'),
    registerVideo: document.getElementById('registerVideo'),
    registerOverlay: document.getElementById('registerOverlay'),
    startRegisterCamera: document.getElementById('startRegisterCamera'),
    captureFaceBtn: document.getElementById('captureFaceBtn'),
    stopRegisterCamera: document.getElementById('stopRegisterCamera'),
    capturePreview: document.getElementById('capturePreview'),
    registerResult: document.getElementById('registerResult'),
    registrationStatusList: document.getElementById('registrationStatusList'),
    
    // Facial Recognition
    video: document.getElementById('video'),
    overlay: document.getElementById('overlay'),
    startCameraBtn: document.getElementById('startCamera'),
    captureBtn: document.getElementById('captureBtn'),
    stopCameraBtn: document.getElementById('stopCamera'),
    faceMatchResult: document.getElementById('faceMatchResult'),
    modelStatus: document.getElementById('modelStatus'),
    
    // Text Attendance
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    searchResults: document.getElementById('searchResults'),
    selectedStudent: document.getElementById('selectedStudent'),
    selectedName: document.getElementById('selectedName'),
    selectedUSN: document.getElementById('selectedUSN'),
    selectedDept: document.getElementById('selectedDept'),
    selectedSem: document.getElementById('selectedSem'),
    markAttendanceBtn: document.getElementById('markAttendanceBtn'),
    quickUSN: document.getElementById('quickUSN'),
    quickMarkBtn: document.getElementById('quickMarkBtn'),
    quickMarkResult: document.getElementById('quickMarkResult'),
    
    // Attendance Records
    filterDate: document.getElementById('filterDate'),
    filterType: document.getElementById('filterType'),
    applyFilter: document.getElementById('applyFilter'),
    exportBtn: document.getElementById('exportBtn'),
    summaryPresent: document.getElementById('summaryPresent'),
    summaryAbsent: document.getElementById('summaryAbsent'),
    summaryPercent: document.getElementById('summaryPercent'),
    attendanceTableBody: document.getElementById('attendanceTableBody'),
    prevPage: document.getElementById('prevPage'),
    nextPage: document.getElementById('nextPage'),
    pageInfo: document.getElementById('pageInfo'),
    
    // Students List
    studentSearch: document.getElementById('studentSearch'),
    studentsGrid: document.getElementById('studentsGrid'),
    studentCount: document.getElementById('studentCount'),
    addStudentBtn: document.getElementById('addStudentBtn'),
    
    // Add Student Modal
    addStudentModal: document.getElementById('addStudentModal'),
    addStudentForm: document.getElementById('addStudentForm'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelAddStudent: document.getElementById('cancelAddStudent'),
    newStudentName: document.getElementById('newStudentName'),
    newStudentUSN: document.getElementById('newStudentUSN'),
    newStudentDept: document.getElementById('newStudentDept'),
    newStudentSem: document.getElementById('newStudentSem'),
    
    // Auth Modal
    loginModal: document.getElementById('loginModal'),
    loginForm: document.getElementById('loginForm'),
    adminPassword: document.getElementById('adminPassword'),
    closeLoginModalBtn: document.getElementById('closeLoginModalBtn'),
    cancelLogin: document.getElementById('cancelLogin'),
    loginError: document.getElementById('loginError'),
    adminLoginBtn: document.getElementById('adminLoginBtn'),
    adminLogoutBtn: document.getElementById('adminLogoutBtn'),
    
    // Utilities
    toast: document.getElementById('toast'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    loadingText: document.getElementById('loadingText')
};

// Utility Functions
function showToast(message, type = 'info') {
    elements.toast.textContent = message;
    elements.toast.className = `toast ${type} show`;
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

function showLoading(text = 'Loading...') {
    elements.loadingText.textContent = text;
    elements.loadingOverlay.classList.add('show');
}

function hideLoading() {
    elements.loadingOverlay.classList.remove('show');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// API Functions
async function apiRequest(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    if (body && method !== 'GET') {
        options.body = JSON.stringify(body);
    }
    
    const response = await fetch(endpoint, options);
    const data = await response.json();
    
    if (!data.success) {
        throw new Error(data.error || 'An error occurred');
    }
    
    return data;
}

async function fetchStudents() {
    try {
        const data = await apiRequest('/api/students');
        state.students = data.data;
        return data.data;
    } catch (error) {
        console.error('Error fetching students:', error);
        showToast('Failed to load students', 'error');
        return [];
    }
}

async function fetchAttendance(filters = {}) {
    try {
        const params = new URLSearchParams();
        if (filters.date) params.append('date', filters.date);
        if (filters.type) params.append('type', filters.type);
        params.append('page', state.currentPage);
        params.append('limit', state.itemsPerPage);
        
        const data = await apiRequest(`/api/attendance?${params.toString()}`);
        state.attendance = data.data;
        return data;
    } catch (error) {
        console.error('Error fetching attendance:', error);
        showToast('Failed to load attendance', 'error');
        return { data: [], pagination: { total: 0, pages: 1 } };
    }
}

async function fetchTodaySummary() {
    try {
        const data = await apiRequest('/api/attendance/summary/today');
        return data.data;
    } catch (error) {
        console.error('Error fetching summary:', error);
        return null;
    }
}

async function markAttendance(studentId, type = 'manual') {
    try {
        const data = await apiRequest('/api/attendance/mark', 'POST', {
            studentId,
            type
        });
        return data.data;
    } catch (error) {
        throw error;
    }
}

async function markAttendanceByUSN(usn, type = 'manual') {
    try {
        const data = await apiRequest('/api/attendance/mark', 'POST', {
            usn,
            type
        });
        return data.data;
    } catch (error) {
        throw error;
    }
}

async function markFacialAttendance(studentId, confidence, imageData) {
    try {
        const formData = new FormData();
        formData.append('matchedStudentId', studentId);
        formData.append('confidence', confidence);
        
        if (imageData) {
            const blob = await fetch(imageData).then(r => r.blob());
            formData.append('image', blob, 'capture.jpg');
        }
        
        const response = await fetch('/api/attendance/facial', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        if (!data.success) {
            throw new Error(data.error);
        }
        return data.data;
    } catch (error) {
        throw error;
    }
}

async function registerFaceDescriptor(studentId, faceDescriptor, imageData) {
    try {
        const formData = new FormData();
        formData.append('faceDescriptor', JSON.stringify(faceDescriptor));
        
        if (imageData) {
            const blob = await fetch(imageData).then(r => r.blob());
            formData.append('faceImage', blob, 'face.jpg');
        }
        
        const response = await fetch(`/api/students/${studentId}/face-descriptor`, {
            method: 'PUT',
            body: formData
        });
        
        const data = await response.json();
        if (!data.success) {
            throw new Error(data.error);
        }
        return data;
    } catch (error) {
        throw error;
    }
}

async function searchStudents(query) {
    try {
        const data = await apiRequest(`/api/students/search?query=${encodeURIComponent(query)}`);
        return data.data;
    } catch (error) {
        console.error('Error searching students:', error);
        return [];
    }
}

// Tab Navigation
function initTabs() {
    elements.tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            
            // Update active tab button
            elements.tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update active tab content
            elements.tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
            
            // Load data for specific tabs
            if (tabId === 'attendance') {
                loadAttendanceRecords();
            } else if (tabId === 'students') {
                renderStudentsList();
            } else if (tabId === 'register') {
                populateStudentDropdown();
                renderRegistrationStatus();
            }
        });
    });
}

// Face Registration Functions
function populateStudentDropdown() {
    elements.registerStudent.innerHTML = '<option value="">-- Select Your Name --</option>';
    
    state.students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.usn})`;
        if (student.faceDescriptor) {
            option.textContent += ' ✓';
        }
        elements.registerStudent.appendChild(option);
    });
}

function renderRegistrationStatus() {
    const registeredCount = state.students.filter(s => s.faceDescriptor).length;
    
    elements.registrationStatusList.innerHTML = `
        <div style="margin-bottom: 1rem; padding: 0.5rem; background: var(--bg-color); border-radius: var(--radius);">
            <strong>Registration Progress:</strong> ${registeredCount} / ${state.students.length} students registered
            <div style="width: 100%; height: 8px; background: var(--border-color); border-radius: 4px; margin-top: 0.5rem;">
                <div style="width: ${(registeredCount / state.students.length) * 100}%; height: 100%; background: var(--success-color); border-radius: 4px; transition: width 0.3s;"></div>
            </div>
        </div>
    `;
    
    state.students.forEach(student => {
        const item = document.createElement('div');
        item.className = 'status-item';
        
        if (student.faceDescriptor) {
            item.innerHTML = `
                <span class="student-name">${student.name} (${student.usn})</span>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <span class="registration-badge registered">✓ Registered</span>
                </div>
            `;
        } else {
            item.innerHTML = `
                <span class="student-name">${student.name} (${student.usn})</span>
                <span class="registration-badge not-registered">✗ Not Registered</span>
            `;
        }
        
        elements.registrationStatusList.appendChild(item);
    });
}

async function deleteFaceRegistration(studentId, studentName) {
    if (!confirm(`Are you sure you want to delete the face registration for ${studentName}? They will need to re-register to use facial recognition.`)) {
        return;
    }
    
    try {
        showLoading('Deleting face registration...');
        await apiRequest(`/api/students/${studentId}/face-descriptor`, 'DELETE');
        
        // Update local state
        const student = state.students.find(s => s.id === studentId);
        if (student) {
            student.faceDescriptor = null;
        }
        
        showToast(`Face registration deleted for ${studentName}`, 'success');
        
        // Refresh the UI
        renderRegistrationStatus();
        populateStudentDropdown();
        updateFaceMatcher();
        
        // Update model status
        const registeredFaces = state.students.filter(s => s.faceDescriptor).length;
        elements.modelStatus.innerHTML = `
            <span class="status-icon">✅</span>
            <span class="status-text">AI Models Loaded | ${registeredFaces} faces registered</span>
        `;
    } catch (error) {
        showToast(error.message || 'Failed to delete face registration', 'error');
    }
    hideLoading();
}

async function startRegisterCamera() {
    const studentId = elements.registerStudent.value;
    
    if (!studentId) {
        showToast('Please select a student first', 'error');
        return;
    }
    
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480 }
        });
        
        state.registerStream = stream;
        elements.registerVideo.srcObject = stream;
        
        elements.startRegisterCamera.disabled = true;
        elements.captureFaceBtn.disabled = false;
        elements.stopRegisterCamera.disabled = false;
        
        showToast('Camera started - Position your face', 'success');
    } catch (error) {
        console.error('Error accessing camera:', error);
        showToast('Failed to access camera', 'error');
    }
}

function stopRegisterCamera() {
    if (state.registerStream) {
        state.registerStream.getTracks().forEach(track => track.stop());
        state.registerStream = null;
    }
    
    elements.registerVideo.srcObject = null;
    elements.startRegisterCamera.disabled = false;
    elements.captureFaceBtn.disabled = true;
    elements.stopRegisterCamera.disabled = true;
    
    // Clear overlay
    const ctx = elements.registerOverlay.getContext('2d');
    ctx.clearRect(0, 0, elements.registerOverlay.width, elements.registerOverlay.height);
    
    showToast('Camera stopped', 'info');
}

async function captureAndRegisterFace() {
    if (!state.modelsLoaded) {
        showToast('AI models not loaded yet', 'error');
        return;
    }
    
    const studentId = parseInt(elements.registerStudent.value);
    
    if (!studentId) {
        showToast('Please select a student', 'error');
        return;
    }
    
    showLoading('Detecting face...');
    
    try {
        // Capture image from video
        const canvas = document.createElement('canvas');
        canvas.width = elements.registerVideo.videoWidth;
        canvas.height = elements.registerVideo.videoHeight;
        canvas.getContext('2d').drawImage(elements.registerVideo, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');
        
        // Show preview
        elements.capturePreview.innerHTML = `<img src="${imageData}" alt="Captured face">`;
        
        // Detect face
        const detection = await faceapi
            .detectSingleFace(elements.registerVideo, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceDescriptor();
        
        if (!detection) {
            elements.registerResult.innerHTML = `
                <div class="result-box error">
                    <p>❌ No face detected. Please position your face clearly.</p>
                </div>
            `;
            showToast('No face detected', 'error');
            return;
        }
        
        // Register the face descriptor
        await registerFaceDescriptor(studentId, Array.from(detection.descriptor), imageData);
        
        // Update local state
        const student = state.students.find(s => s.id === studentId);
        if (student) {
            student.faceDescriptor = Array.from(detection.descriptor);
        }
        
        elements.registerResult.innerHTML = `
            <div class="result-box success">
                <p>✅ Face registered successfully!</p>
                <p><strong>${student.name}</strong> can now use facial recognition for attendance.</p>
            </div>
        `;
        
        showToast(`Face registered for ${student.name}`, 'success');
        
        // Refresh the registration status
        renderRegistrationStatus();
        populateStudentDropdown();
        
        // Update face matcher for recognition
        updateFaceMatcher();
        
    } catch (error) {
        console.error('Error registering face:', error);
        showToast('Failed to register face', 'error');
        elements.registerResult.innerHTML = `
            <div class="result-box error">
                <p>❌ Error: ${error.message}</p>
            </div>
        `;
    }
    
    hideLoading();
}

function updateFaceMatcher() {
    const studentsWithFaces = state.students.filter(s => s.faceDescriptor);
    
    if (studentsWithFaces.length > 0) {
        const descriptors = studentsWithFaces.map(s => 
            new faceapi.LabeledFaceDescriptors(
                s.name,
                [new Float32Array(s.faceDescriptor)]
            )
        );
        
        state.labeledFaceDescriptors = descriptors;
        state.faceMatcher = new faceapi.FaceMatcher(descriptors, 0.6);
        
        console.log(`Face matcher updated with ${descriptors.length} registered faces`);
    }
}

// Facial Recognition Functions
async function loadFaceApiModels() {
    showLoading('Loading AI Models...');
    
    try {
        // Load face-api.js models from CDN
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
        
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);
        
        state.modelsLoaded = true;
        
        // Check for registered faces
        const registeredFaces = state.students.filter(s => s.faceDescriptor);
        if (registeredFaces.length > 0) {
            updateFaceMatcher();
        }
        
        elements.modelStatus.innerHTML = `
            <span class="status-icon">✅</span>
            <span class="status-text">AI Models Loaded | ${registeredFaces.length} faces registered</span>
        `;
        elements.modelStatus.classList.add('loaded');
        
        showToast('AI Models loaded successfully!', 'success');
    } catch (error) {
        console.error('Error loading models:', error);
        elements.modelStatus.innerHTML = `
            <span class="status-icon">⚠️</span>
            <span class="status-text">Model loading failed. Facial recognition may not work.</span>
        `;
        showToast('Failed to load AI models', 'error');
    }
    
    hideLoading();
}

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480 }
        });
        
        state.stream = stream;
        elements.video.srcObject = stream;
        
        elements.startCameraBtn.disabled = true;
        elements.captureBtn.disabled = false;
        elements.stopCameraBtn.disabled = false;
        
        // Start face detection
        startFaceDetection();
        
        showToast('Camera started', 'success');
    } catch (error) {
        console.error('Error accessing camera:', error);
        showToast('Failed to access camera. Please allow camera permissions.', 'error');
    }
}

function stopCamera() {
    if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
        state.stream = null;
    }
    
    if (state.detectionInterval) {
        clearInterval(state.detectionInterval);
        state.detectionInterval = null;
    }
    
    elements.video.srcObject = null;
    elements.startCameraBtn.disabled = false;
    elements.captureBtn.disabled = true;
    elements.stopCameraBtn.disabled = true;
    
    // Clear overlay
    const ctx = elements.overlay.getContext('2d');
    ctx.clearRect(0, 0, elements.overlay.width, elements.overlay.height);
    
    showToast('Camera stopped', 'info');
}

function startFaceDetection() {
    const displaySize = { width: elements.video.videoWidth || 640, height: elements.video.videoHeight || 480 };
    faceapi.matchDimensions(elements.overlay, displaySize);
    
    state.detectionInterval = setInterval(async () => {
        if (!state.modelsLoaded || !state.stream) return;
        
        try {
            const detections = await faceapi
                .detectAllFaces(elements.video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptors();
            
            const ctx = elements.overlay.getContext('2d');
            ctx.clearRect(0, 0, elements.overlay.width, elements.overlay.height);
            
            if (detections.length > 0) {
                const resizedDetections = faceapi.resizeResults(detections, displaySize);
                
                // Draw detection boxes
                faceapi.draw.drawDetections(elements.overlay, resizedDetections);
                
                // Store the last detected face descriptor
                state.lastDetectedFace = detections[0].descriptor;
                
                // Try to find match if we have registered faces
                if (state.faceMatcher) {
                    const results = resizedDetections.map(d => state.faceMatcher.findBestMatch(d.descriptor));
                    
                    results.forEach((result, i) => {
                        const box = resizedDetections[i].detection.box;
                        const drawBox = new faceapi.draw.DrawBox(box, { label: result.toString() });
                        drawBox.draw(elements.overlay);
                    });
                    
                    const bestMatch = results[0];
                    if (bestMatch.label !== 'unknown') {
                        elements.faceMatchResult.innerHTML = `
                            <div class="result-box success">
                                <p>👤 Face Detected: <strong>${bestMatch.label}</strong></p>
                                <p>Confidence: ${bestMatch.distance < 0.5 ? 'High' : 'Medium'}</p>
                                <p>Click "Capture & Mark Attendance" to record</p>
                            </div>
                        `;
                    } else {
                        elements.faceMatchResult.innerHTML = `
                            <div class="result-box error">
                                <p>❌ Face not recognized</p>
                                <p>Please register your face first or use text attendance</p>
                            </div>
                        `;
                    }
                } else {
                    elements.faceMatchResult.innerHTML = `
                        <div class="result-box info">
                            <p>👤 Face detected! But no faces are registered yet.</p>
                            <p>Go to "Register Face" tab to register students first.</p>
                        </div>
                    `;
                }
            } else {
                state.lastDetectedFace = null;
                elements.faceMatchResult.innerHTML = '';
            }
        } catch (error) {
            console.error('Detection error:', error);
        }
    }, 100);
}

async function captureAndMarkAttendance() {
    if (!state.lastDetectedFace) {
        showToast('No face detected. Please position your face in front of the camera.', 'error');
        return;
    }
    
    if (!state.faceMatcher) {
        showToast('No faces registered. Please register faces first.', 'error');
        return;
    }
    
    showLoading('Processing face...');
    
    try {
        // Capture image from video
        const canvas = document.createElement('canvas');
        canvas.width = elements.video.videoWidth;
        canvas.height = elements.video.videoHeight;
        canvas.getContext('2d').drawImage(elements.video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');
        
        // Find match
        const match = state.faceMatcher.findBestMatch(state.lastDetectedFace);
        
        if (match.label === 'unknown') {
            elements.faceMatchResult.innerHTML = `
                <div class="result-box error">
                    <p>❌ Face not recognized in our database</p>
                    <p>Please register your face first</p>
                </div>
            `;
            showToast('Face not recognized', 'error');
            hideLoading();
            return;
        }
        
        const student = state.students.find(s => s.name === match.label);
        
        if (!student) {
            showToast('Student not found', 'error');
            hideLoading();
            return;
        }
        
        elements.faceMatchResult.innerHTML = `
            <div class="result-box success">
                <p>✅ Face Recognized!</p>
                <p><strong>${student.name}</strong> (${student.usn})</p>
                <p>Confidence: ${match.distance < 0.5 ? 'High' : 'Medium'} (${Math.round((1 - match.distance) * 100)}%)</p>
            </div>
        `;
        
        // Mark attendance
        const result = await markFacialAttendance(student.id, 1 - match.distance, imageData);
        showToast(`Attendance marked for ${student.name}`, 'success');
        
        // Update stats
        updateHeaderStats();
        
    } catch (error) {
        console.error('Error capturing attendance:', error);
        showToast(error.message || 'Failed to mark attendance', 'error');
    }
    
    hideLoading();
}

// Text Attendance Functions
async function searchAndDisplayStudents(query) {
    if (!query || query.length < 2) {
        elements.searchResults.innerHTML = '';
        return;
    }
    
    const results = await searchStudents(query);
    
    if (results.length === 0) {
        elements.searchResults.innerHTML = '<p class="no-results">No students found</p>';
        return;
    }
    
    elements.searchResults.innerHTML = results.map(student => `
        <div class="search-result-item" data-id="${student.id}" data-usn="${student.usn}" data-name="${student.name}" data-dept="${student.department}" data-sem="${student.semester}">
            <div class="student-info">
                <strong>${student.name}</strong>
                <span class="usn">${student.usn}</span>
            </div>
            <span class="select-btn">Select</span>
        </div>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => selectStudent(item));
    });
}

function selectStudent(element) {
    // Remove previous selection
    document.querySelectorAll('.search-result-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    element.classList.add('selected');
    
    const student = {
        id: element.dataset.id,
        usn: element.dataset.usn,
        name: element.dataset.name,
        department: element.dataset.dept,
        semester: element.dataset.sem
    };
    
    state.selectedStudent = student;
    
    elements.selectedName.textContent = student.name;
    elements.selectedUSN.textContent = student.usn;
    elements.selectedDept.textContent = student.department;
    elements.selectedSem.textContent = student.semester;
    elements.selectedStudent.style.display = 'block';
}

async function markSelectedAttendance() {
    if (!state.selectedStudent) {
        showToast('Please select a student first', 'error');
        return;
    }
    
    try {
        showLoading('Marking attendance...');
        const result = await markAttendance(state.selectedStudent.id, 'text_search');
        
        showToast(`Attendance marked for ${state.selectedStudent.name}`, 'success');
        
        // Reset selection
        state.selectedStudent = null;
        elements.selectedStudent.style.display = 'none';
        elements.searchResults.innerHTML = '';
        elements.searchInput.value = '';
        
        updateHeaderStats();
    } catch (error) {
        showToast(error.message || 'Failed to mark attendance', 'error');
    }
    
    hideLoading();
}

async function quickMarkByUSN() {
    const usn = elements.quickUSN.value.trim();
    
    if (!usn) {
        showToast('Please enter a USN', 'error');
        return;
    }
    
    try {
        showLoading('Marking attendance...');
        const result = await markAttendanceByUSN(usn.toUpperCase(), 'text_search');
        
        elements.quickMarkResult.innerHTML = `
            <div class="result-box success">
                <p>✅ Attendance marked for <strong>${result.studentName}</strong> (${result.usn})</p>
                <p>Check-in: ${formatTime(result.checkIn)}</p>
            </div>
        `;
        
        showToast(`Attendance marked for ${result.studentName}`, 'success');
        elements.quickUSN.value = '';
        
        updateHeaderStats();
    } catch (error) {
        elements.quickMarkResult.innerHTML = `
            <div class="result-box error">
                <p>❌ ${error.message}</p>
            </div>
        `;
    }
    
    hideLoading();
}

// Attendance Records Functions
async function loadAttendanceRecords() {
    showLoading('Loading attendance records...');
    
    const filters = {};
    if (elements.filterDate.value) filters.date = elements.filterDate.value;
    
    const result = await fetchAttendance(filters);
    
    renderAttendanceTable(result.data);
    renderPagination(result.pagination);
    updateSummary();
    
    hideLoading();
}

function renderAttendanceTable(records) {
    if (records.length === 0) {
        elements.attendanceTableBody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align: center; padding: 2rem;">No attendance records found</td>
            </tr>
        `;
        return;
    }
    
    elements.attendanceTableBody.innerHTML = records.map((record, index) => `
        <tr>
            <td>${(state.currentPage - 1) * state.itemsPerPage + index + 1}</td>
            <td>${record.usn}</td>
            <td>${record.studentName}</td>
            <td>${record.department}</td>
            <td>${formatDate(record.date)}</td>
            <td>${formatTime(record.checkIn)}</td>
            <td>${record.checkOut ? formatTime(record.checkOut) : '-'}</td>
            <td><span class="type-badge ${record.type}">${record.type.replace('_', ' ')}</span></td>
            <td>
                <div style="display: flex; gap: 0.25rem; flex-wrap: wrap;">
                    ${!record.checkOut ? `<button class="btn btn-success" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="checkoutAttendance(${record.id})" title="Check Out">Out</button>` : ''}
                    <button class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="deleteAttendance(${record.id}, '${record.studentName}')" title="Delete Record">🗑</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderPagination(pagination) {
    elements.pageInfo.textContent = `Page ${pagination.page} of ${pagination.pages || 1}`;
    elements.prevPage.disabled = pagination.page <= 1;
    elements.nextPage.disabled = pagination.page >= pagination.pages;
}

async function updateSummary() {
    const summary = await fetchTodaySummary();
    
    if (summary) {
        elements.summaryPresent.textContent = summary.present;
        elements.summaryAbsent.textContent = summary.absent;
        const percent = summary.totalStudents > 0 
            ? Math.round((summary.present / summary.totalStudents) * 100) 
            : 0;
        elements.summaryPercent.textContent = `${percent}%`;
    }
}

async function checkoutAttendance(recordId) {
    try {
        showLoading('Processing checkout...');
        await apiRequest(`/api/attendance/${recordId}/checkout`, 'PUT');
        showToast('Checked out successfully', 'success');
        loadAttendanceRecords();
    } catch (error) {
        showToast('Failed to check out', 'error');
    }
    hideLoading();
}

async function deleteAttendance(recordId, studentName) {
    if (!confirm(`Are you sure you want to delete the attendance record for ${studentName}?`)) {
        return;
    }
    
    try {
        showLoading('Deleting record...');
        await apiRequest(`/api/attendance/${recordId}`, 'DELETE');
        showToast('Attendance record deleted successfully', 'success');
        loadAttendanceRecords();
        updateHeaderStats();
    } catch (error) {
        showToast('Failed to delete record', 'error');
    }
    hideLoading();
}

function exportToCSV() {
    const records = state.attendance;
    
    if (records.length === 0) {
        showToast('No records to export', 'error');
        return;
    }
    
    const headers = ['ID', 'USN', 'Name', 'Department', 'Date', 'Check In', 'Check Out', 'Type'];
    const csvContent = [
        headers.join(','),
        ...records.map(r => [
            r.id,
            r.usn,
            `"${r.studentName}"`,
            r.department,
            r.date,
            r.checkIn,
            r.checkOut || '',
            r.type
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    showToast('Exported successfully', 'success');
}

// Students List Functions
async function renderStudentsList() {
    const searchTerm = elements.studentSearch.value.toLowerCase();
    let students = state.students;
    
    if (searchTerm) {
        students = students.filter(s => 
            s.name.toLowerCase().includes(searchTerm) ||
            s.usn.toLowerCase().includes(searchTerm)
        );
    }
    
    // Get today's attendance for present/absent status
    const summary = await fetchTodaySummary();
    const presentIds = summary ? new Set(summary.presentRecords.map(r => r.studentId)) : new Set();
    
    elements.studentsGrid.innerHTML = students.map(student => {
        const isPresent = presentIds.has(student.id);
        const deleteBtn = state.isAdmin 
            ? `<button class="btn btn-danger" style="margin-top: 0.5rem; padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="deleteStudent(${student.id}, '${student.name}')" title="Delete Student">🗑 Delete</button>`
            : '';
        
        return `
            <div class="student-item">
                ${getStudentAvatar(student)}
                <div class="student-details">
                    <h4>${student.name}</h4>
                    <p>${student.usn}</p>
                    <p>Semester ${student.semester} - ${student.department}</p>
                    ${student.faceDescriptor ? '<p style="color: var(--success-color); font-size: 0.8rem;">✓ Face Registered</p>' : ''}
                </div>
                <div style="display: flex; flex-direction: column; gap: 0.5rem; align-items: flex-end;">
                    <span class="present-badge ${isPresent ? 'present' : 'absent'}">
                        ${isPresent ? 'Present' : 'Absent'}
                    </span>
                    ${deleteBtn}
                </div>
            </div>
        `;
    }).join('');
    
    elements.studentCount.textContent = students.length;
}

// Header Stats
async function deleteStudent(studentId, studentName) {
    if (!confirm(`Are you sure you want to delete ${studentName}?`)) return;

    try {
        showLoading('Deleting student...');
        await apiRequest(`/api/students/${studentId}`, 'DELETE');
        
        // Refresh everything
        await fetchStudents();
        await updateHeaderStats();
        renderStudentsList();
        populateStudentDropdown();
        renderRegistrationStatus();
        updateFaceMatcher();

        showToast(`Student "${studentName}" deleted successfully`, 'success');
    } catch (error) {
        showToast(error.message || 'Failed to delete student', 'error');
    }

    hideLoading();
}

async function updateHeaderStats() {
    const summary = await fetchTodaySummary();
    
    if (summary) {
        elements.totalStudents.textContent = summary.totalStudents;
        elements.presentToday.textContent = summary.present;
        elements.absentToday.textContent = summary.absent;
    }
}

// Add Student Modal Functions
function openAddStudentModal() {
    elements.addStudentModal.style.display = 'flex';
    elements.addStudentForm.reset();
}

function closeAddStudentModal() {
    elements.addStudentModal.style.display = 'none';
    elements.addStudentForm.reset();
}

async function addNewStudent(e) {
    e.preventDefault();
    
    const name = elements.newStudentName.value.trim().toUpperCase();
    const usn = elements.newStudentUSN.value.trim().toUpperCase();
    const department = elements.newStudentDept.value;
    const semester = parseInt(elements.newStudentSem.value);
    
    if (!name || !usn) {
        showToast('Name and USN are required', 'error');
        return;
    }
    
    // Check if USN already exists
    const existingStudent = state.students.find(s => s.usn.toLowerCase() === usn.toLowerCase());
    if (existingStudent) {
        showToast('A student with this USN already exists', 'error');
        return;
    }
    
    try {
        showLoading('Adding student...');
        
        const data = await apiRequest('/api/students', 'POST', {
            name,
            usn,
            department,
            semester
        });
        
        // Update local state
        state.students.push(data.data);
        
        showToast(`Student "${name}" added successfully!`, 'success');
        closeAddStudentModal();
        
        // Refresh UI
        renderStudentsList();
        populateStudentDropdown();
        updateHeaderStats();
        
    } catch (error) {
        showToast(error.message || 'Failed to add student', 'error');
    }
    
    hideLoading();
}

// Authentication Functions
function checkAuthStatus() {
    if (state.authToken) {
        // Verify token with server
        fetch('/api/auth/verify', {
            headers: { 'Authorization': state.authToken }
        }).then(response => response.json())
          .then(data => {
              if (data.success) {
                  state.isAdmin = true;
                  updateAuthUI();
              } else {
                  state.authToken = null;
                  state.isAdmin = false;
                  localStorage.removeItem('adminToken');
                  updateAuthUI();
              }
          })
          .catch(() => {
              state.authToken = null;
              state.isAdmin = false;
              localStorage.removeItem('adminToken');
              updateAuthUI();
          });
    } else {
        updateAuthUI();
    }
}

function updateAuthUI() {
    if (state.isAdmin) {
        elements.adminLoginBtn.style.display = 'none';
        elements.adminLogoutBtn.style.display = 'flex';
    } else {
        elements.adminLoginBtn.style.display = 'flex';
        elements.adminLogoutBtn.style.display = 'none';
    }
}

function openLoginModal() {
    elements.loginModal.style.display = 'flex';
    elements.loginForm.reset();
    elements.loginError.style.display = 'none';
}

function closeLoginModal() {
    elements.loginModal.style.display = 'none';
    elements.loginForm.reset();
    elements.loginError.style.display = 'none';
}

async function handleLogin(e) {
    e.preventDefault();
    
    const password = elements.adminPassword.value;
    
    try {
        showLoading('Logging in...');
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            state.authToken = data.token;
            state.isAdmin = true;
            localStorage.setItem('adminToken', data.token);
            
            showToast('Login successful!', 'success');
            closeLoginModal();
            updateAuthUI();
            
            // Re-render students list to show delete buttons for admin
            if (document.querySelector('#students-tab.active')) {
                renderStudentsList();
            }
        } else {
            elements.loginError.style.display = 'block';
            elements.loginError.querySelector('p').textContent = data.error || 'Invalid password';
        }
    } catch (error) {
        showToast('Login failed: ' + error.message, 'error');
    }
    
    hideLoading();
}

async function handleLogout() {
    try {
        await fetch('/api/auth/logout', {
            method: 'POST',
            headers: { 'Authorization': state.authToken }
        });
    } catch (error) {
        // Ignore errors
    }
    
    state.authToken = null;
    state.isAdmin = false;
    localStorage.removeItem('adminToken');
    
    showToast('Logged out successfully', 'success');
    updateAuthUI();
    
    // Re-render students list to hide delete buttons
    if (document.querySelector('#students-tab.active')) {
        renderStudentsList();
    }
}

// Helper function to get student avatar HTML
function getStudentAvatar(student) {
    if (student.faceImage) {
        return `
            <div class="student-avatar">
                <img src="/uploads/${student.faceImage}" alt="${student.name}">
            </div>
        `;
    } else {
        // Show initials as placeholder
        const initials = student.name.split(' ').map(n => n[0]).slice(0, 2).join('');
        return `
            <div class="student-avatar">
                <span class="avatar-placeholder">${initials}</span>
            </div>
        `;
    }
}

// Event Listeners
function initEventListeners() {
    // Face Registration
    elements.startRegisterCamera.addEventListener('click', startRegisterCamera);
    elements.stopRegisterCamera.addEventListener('click', stopRegisterCamera);
    elements.captureFaceBtn.addEventListener('click', captureAndRegisterFace);
    
    // Facial Recognition
    elements.startCameraBtn.addEventListener('click', startCamera);
    elements.stopCameraBtn.addEventListener('click', stopCamera);
    elements.captureBtn.addEventListener('click', captureAndMarkAttendance);
    
    // Text Attendance
    elements.searchBtn.addEventListener('click', () => {
        searchAndDisplayStudents(elements.searchInput.value);
    });
    
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchAndDisplayStudents(elements.searchInput.value);
        }
    });
    
    elements.markAttendanceBtn.addEventListener('click', markSelectedAttendance);
    
    elements.quickMarkBtn.addEventListener('click', quickMarkByUSN);
    
    elements.quickUSN.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            quickMarkByUSN();
        }
    });
    
    // Attendance Records
    elements.applyFilter.addEventListener('click', () => {
        state.currentPage = 1;
        loadAttendanceRecords();
    });
    
    elements.exportBtn.addEventListener('click', exportToCSV);
    
    elements.prevPage.addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            loadAttendanceRecords();
        }
    });
    
    elements.nextPage.addEventListener('click', () => {
        state.currentPage++;
        loadAttendanceRecords();
    });
    
    // Student Search
    elements.studentSearch.addEventListener('input', () => {
        renderStudentsList();
    });
    
    // Add Student Modal
    elements.addStudentBtn.addEventListener('click', openAddStudentModal);
    elements.closeModalBtn.addEventListener('click', closeAddStudentModal);
    elements.cancelAddStudent.addEventListener('click', closeAddStudentModal);
    elements.addStudentForm.addEventListener('submit', addNewStudent);
    
    // Close modal when clicking outside
    elements.addStudentModal.addEventListener('click', (e) => {
        if (e.target === elements.addStudentModal) {
            closeAddStudentModal();
        }
    });
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && elements.addStudentModal.style.display === 'flex') {
            closeAddStudentModal();
        }
        if (e.key === 'Escape' && elements.loginModal.style.display === 'flex') {
            closeLoginModal();
        }
    });
    
    // Auth Buttons
    elements.adminLoginBtn.addEventListener('click', openLoginModal);
    elements.adminLogoutBtn.addEventListener('click', handleLogout);
    elements.closeLoginModalBtn.addEventListener('click', closeLoginModal);
    elements.cancelLogin.addEventListener('click', closeLoginModal);
    elements.loginForm.addEventListener('submit', handleLogin);
    
    // Close login modal when clicking outside
    elements.loginModal.addEventListener('click', (e) => {
        if (e.target === elements.loginModal) {
            closeLoginModal();
        }
    });
}

// Initialize Application
async function init() {
    showLoading('Initializing AI Attendance Assistant...');
    
    try {
        // Check authentication status
        checkAuthStatus();
        
        // Fetch initial data
        await fetchStudents();
        await updateHeaderStats();
        
        // Initialize UI
        initTabs();
        initEventListeners();
        
        // Load AI models
        await loadFaceApiModels();
        
        // Set today's date as default filter
        elements.filterDate.value = new Date().toISOString().split('T')[0];
        
        // Populate student dropdown for registration
        populateStudentDropdown();
        
        showToast('AI Attendance Assistant ready!', 'success');
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Failed to initialize application', 'error');
    }
    
    hideLoading();
}

// Make functions available globally
window.checkoutAttendance = checkoutAttendance;
window.deleteAttendance = deleteAttendance;
window.deleteFaceRegistration = deleteFaceRegistration;
window.deleteStudent = deleteStudent;

// Start the application when DOM is ready
document.addEventListener('DOMContentLoaded', init);
