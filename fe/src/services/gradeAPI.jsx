import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Tạo hoặc cập nhật điểm
export const createGrade = async (gradeData) => {
    const response = await axios.post(`${API_URL}/grades`, gradeData);
    return response.data;
};

// Cập nhật điểm
export const updateGrade = async (gradeId, gradeData) => {
    const response = await axios.put(`${API_URL}/grades/${gradeId}`, gradeData);
    return response.data;
};

// Xóa điểm
export const deleteGrade = async (gradeId) => {
    const response = await axios.delete(`${API_URL}/grades/${gradeId}`);
    return response.data;
};

// Lấy tất cả điểm của lớp (bao gồm điểm chuyên cần, quá trình, tổng kết)
export const getGradesByClass = async (classId) => {
    const response = await axios.get(`${API_URL}/grades/class/${classId}`);
    return response.data;
};

// Lấy điểm của một sinh viên
export const getGradesByStudent = async (classId, studentId) => {
    const response = await axios.get(`${API_URL}/grades/class/${classId}/student/${studentId}`);
    return response.data;
};

// Lấy cấu hình trọng số của lớp
export const getGradeConfig = async (classId) => {
    const response = await axios.get(`${API_URL}/grades/class/${classId}/config`);
    return response.data;
};

// Cập nhật cấu hình trọng số
export const updateGradeConfig = async (classId, configData) => {
    const response = await axios.put(`${API_URL}/grades/class/${classId}/config`, configData);
    return response.data;
};

// Tạo cấu hình mặc định
export const createDefaultGradeConfig = async (classId) => {
    const response = await axios.post(`${API_URL}/grades/class/${classId}/config/default`);
    return response.data;
};
