import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Award, CheckCircle, XCircle } from 'lucide-react';

function StudentClassDetail() {
    const { id } = useParams();
    const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' or 'grades'
    const [attendance, setAttendance] = useState({ records: [], summary: {} });
    const [grades, setGrades] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [attendanceRes, gradesRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/student-data/classes/${id}/attendance`),
                axios.get(`http://localhost:5000/api/student-data/classes/${id}/grades`)
            ]);
            setAttendance(attendanceRes.data);
            setGrades(gradesRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Chi tiết lớp học</h1>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('attendance')}
                    className={`px-6 py-3 font-semibold transition ${activeTab === 'attendance'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <Calendar size={20} />
                        <span>Điểm danh</span>
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('grades')}
                    className={`px-6 py-3 font-semibold transition ${activeTab === 'grades'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <Award size={20} />
                        <span>Điểm số</span>
                    </div>
                </button>
            </div>

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
                <div>
                    {/* Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-blue-600 font-semibold mb-1">Tổng buổi</p>
                            <p className="text-3xl font-bold text-blue-700">{attendance.summary.total}</p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                            <p className="text-green-600 font-semibold mb-1">Có mặt</p>
                            <p className="text-3xl font-bold text-green-700">{attendance.summary.present}</p>
                        </div>
                        <div className="bg-red-50 p-4 rounded-lg">
                            <p className="text-red-600 font-semibold mb-1">Vắng</p>
                            <p className="text-3xl font-bold text-red-700">{attendance.summary.absent}</p>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg">
                            <p className="text-purple-600 font-semibold mb-1">Tỷ lệ</p>
                            <p className="text-3xl font-bold text-purple-700">{attendance.summary.rate}%</p>
                        </div>
                    </div>

                    {/* Records */}
                    <div className="bg-white rounded-lg shadow">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Ngày</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {attendance.records.map((record, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-700">
                                            {new Date(record.date).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="px-6 py-4">
                                            {record.status ? (
                                                <span className="inline-flex items-center gap-2 text-green-600 font-medium">
                                                    <CheckCircle size={18} />
                                                    Có mặt
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-2 text-red-600 font-medium">
                                                    <XCircle size={18} />
                                                    Vắng
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Grades Tab */}
            {activeTab === 'grades' && grades && (
                <div>
                    <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-6">Bảng điểm</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                                <p className="text-gray-600 mb-2">Điểm giữa kỳ (GK)</p>
                                <div className="flex items-end gap-2">
                                    <p className="text-4xl font-bold text-blue-600">{grades.grades.midterm}</p>
                                    <p className="text-gray-500 mb-1">/10</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-gray-600 mb-2">Điểm thưởng</p>
                                <div className="flex items-end gap-2">
                                    <p className="text-4xl font-bold text-green-600">{grades.grades.bonus}</p>
                                    <p className="text-gray-500 mb-1">/10</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-gray-600 mb-2">Điểm chuyên cần</p>
                                <div className="flex items-end gap-2">
                                    <p className="text-4xl font-bold text-purple-600">{grades.grades.attendance}</p>
                                    <p className="text-gray-500 mb-1">({grades.absent_count} buổi vắng)</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-gray-600 mb-2">Điểm cuối kỳ (CK)</p>
                                <div className="flex items-end gap-2">
                                    <p className="text-4xl font-bold text-orange-600">
                                        {grades.grades.final !== null ? grades.grades.final : '-'}
                                    </p>
                                    <p className="text-gray-500 mb-1">/10</p>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <p className="text-blue-600 font-semibold mb-2">Điểm quá trình (QT)</p>
                                    <p className="text-3xl font-bold text-blue-700">{grades.grades.process}</p>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <p className="text-green-600 font-semibold mb-2">Điểm tổng kết (TK)</p>
                                    <p className="text-3xl font-bold text-green-700">
                                        {grades.grades.final_grade !== null ? grades.grades.final_grade : 'Chưa có'}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 text-sm text-gray-600">
                                <p>Trọng số: GK {grades.config.midterm_weight}% - CK {grades.config.final_weight}%</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default StudentClassDetail;
