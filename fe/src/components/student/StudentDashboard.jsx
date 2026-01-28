import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BookOpen, TrendingUp, Users } from 'lucide-react';

function StudentDashboard() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/student-data/classes');
            setClasses(response.data);
        } catch (error) {
            console.error('Error fetching classes:', error);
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
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Danh sách lớp học</h1>
                <p className="text-gray-600">Các lớp học bạn đang tham gia</p>
            </div>

            {classes.length === 0 ? (
                <div className="text-center py-12">
                    <BookOpen size={64} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">Bạn chưa tham gia lớp học nào</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {classes.map((classItem) => (
                        <div
                            key={classItem.id}
                            onClick={() => navigate(`/student/class/${classItem.id}`)}
                            className="bg-white rounded-lg shadow-md hover:shadow-lg transition duration-200 cursor-pointer p-6 border border-gray-200"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                                        {classItem.name}
                                    </h3>
                                    <p className="text-gray-600 text-sm flex items-center gap-2">
                                        <Users size={16} />
                                        Giáo viên: {classItem.teacher_name || 'Chưa phân công'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-200">
                                <div className="flex items-center gap-2 text-blue-600">
                                    <BookOpen size={18} />
                                    <span className="text-sm font-medium">Xem chi tiết</span>
                                </div>
                                <div className="flex items-center gap-2 text-green-600">
                                    <TrendingUp size={18} />
                                    <span className="text-sm font-medium">Điểm số</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default StudentDashboard;
