import { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import * as authAPI from '../services/authAPI';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [role, setRole] = useState(localStorage.getItem('role') || null); // 'teacher' or 'student'
    const [loading, setLoading] = useState(true);

    // Configure axios to send token with every request
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
    }, [token]);

    // Verify token on mount
    useEffect(() => {
        const verifyAuth = async () => {
            if (token && role) {
                try {
                    let data;
                    if (role === 'student') {
                        data = await authAPI.verifyStudentToken();
                        setUser(data.student);
                    } else {
                        data = await authAPI.verifyToken();
                        setUser(data.teacher);
                    }
                } catch (error) {
                    console.error('Token verification failed:', error);
                    logout();
                }
            }
            setLoading(false);
        };

        verifyAuth();
    }, []);

    // Login Teacher
    const login = async (username, password) => {
        try {
            const data = await authAPI.login(username, password);
            setToken(data.token);
            setUser(data.teacher);
            setRole('teacher');
            localStorage.setItem('token', data.token);
            localStorage.setItem('role', 'teacher');
            axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Đăng nhập thất bại'
            };
        }
    };

    // Login Student
    const loginStudent = async (student_id, password) => {
        try {
            const data = await authAPI.loginStudent(student_id, password);
            setToken(data.token);
            setUser(data.student);
            setRole('student');
            localStorage.setItem('token', data.token);
            localStorage.setItem('role', 'student');
            axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Đăng nhập thất bại'
            };
        }
    };

    // Logout
    const logout = () => {
        setToken(null);
        setUser(null);
        setRole(null);
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        delete axios.defaults.headers.common['Authorization'];
    };

    // Auto logout on 401
    useEffect(() => {
        const interceptor = axios.interceptors.response.use(
            response => response,
            error => {
                if (error.response?.status === 401) {
                    logout();
                }
                return Promise.reject(error);
            }
        );

        return () => axios.interceptors.response.eject(interceptor);
    }, []);

    const value = {
        user,
        token,
        role,
        login,
        loginStudent,
        logout,
        isAuthenticated: !!token && !!user,
        loading
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
