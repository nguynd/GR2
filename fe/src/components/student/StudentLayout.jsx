import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, UserCircle, KeyRound, Home } from 'lucide-react';
import Hlogo from '../../assets/Hlogo.svg';

function StudentLayout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div className="flex items-center gap-x-2 cursor-pointer" onClick={() => navigate('/student')}>
                            <img className="h-8" src={Hlogo} alt="Logo" />
                            <div className="text-[#cf0e23] font-bold text-lg">Student Portal</div>
                        </div>

                        {/* User Menu */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-gray-700">
                                <UserCircle size={24} className="text-blue-600" />
                                <div>
                                    <p className="font-semibold text-sm">{user?.name || 'Student'}</p>
                                    <p className="text-xs text- gray-500">{user?.student_id}</p>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/student')}
                                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                                title="Trang chủ"
                            >
                                <Home size={18} />
                            </button>

                            <button
                                onClick={() => navigate('/change-password')}
                                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                                title="Đổi mật khẩu"
                            >
                                <KeyRound size={18} />
                            </button>

                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                            >
                                <LogOut size={18} />
                                <span className="font-medium">Đăng xuất</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto">
                {children}
            </main>
        </div>
    );
}

export default StudentLayout;
