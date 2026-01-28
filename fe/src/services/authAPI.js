import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';
const STUDENT_API_URL = 'http://localhost:5000/api/student-auth';

// Login
export const login = async (username, password) => {
    const response = await axios.post(`${API_URL}/login`, {
        username,
        password
    });
    return response.data; // {token, teacher: {id, username, full_name, email}}
};

// Verify token
export const verifyToken = async () => {
    const response = await axios.get(`${API_URL}/verify`);
    return response.data; // {teacher: {...}}
};

// Get profile
export const getProfile = async () => {
    const response = await axios.get(`${API_URL}/profile`);
    return response.data; // {id, username, full_name, email, created_at}
};

// Student Login
export const loginStudent = async (student_id, password) => {
    const response = await axios.post(`${STUDENT_API_URL}/login`, {
        student_id,
        password
    });
    return response.data; // {token, student: {id, student_id, name, email, role}}
};

// Verify student token
export const verifyStudentToken = async () => {
    const response = await axios.get(`${STUDENT_API_URL}/verify`);
    return response.data; // {student: {...}}
};
