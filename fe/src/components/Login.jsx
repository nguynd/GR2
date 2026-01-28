import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock, User, LogIn, GraduationCap, UserRound } from 'lucide-react';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('teacher'); // 'teacher' or 'student'
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login, loginStudent } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        let result;
        if (role === 'student') {
            result = await loginStudent(username, password);
        } else {
            result = await login(username, password);
        }

        if (result.success) {
            if (role === 'student') {
                navigate('/student');
            } else {
                navigate('/');
            }
        } else {
            setError(result.error);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4">
            <div className="w-full max-w-md">
                {/* Card */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
                    {/* Logo/Title */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
                            <Lock className="text-white" size={32} />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">Hệ thống điểm danh</h1>
                        <p className="text-white/80">Đăng nhập để tiếp tục</p>
                    </div>

                    {/* Role Toggle */}
                    <div className="flex gap-2 mb-6">
                        <button
                            type="button"
                            onClick={() => setRole('teacher')}
                            className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 flex items-center justify-center gap-2 ${role === 'teacher'
                                    ? 'bg-white text-purple-600'
                                    : 'bg-white/10 text-white hover:bg-white/20'
                                }`}
                        >
                            <UserRound size={20} />
                            <span>Giáo viên</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('student')}
                            className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 flex items-center justify-center gap-2 ${role === 'student'
                                    ? 'bg-white text-purple-600'
                                    : 'bg-white/10 text-white hover:bg-white/20'
                                }`}
                        >
                            <GraduationCap size={20} />
                            <span>Sinh viên</span>
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Error message */}
                        {error && (
                            <div className="bg-red-500/20 border border-red-500/50 text-white px-4 py-3 rounded-lg">
                                {error}
                            </div>
                        )}

                        {/* Username/Email */}
                        <div>
                            <label className="block text-white text-sm font-medium mb-2">
                                {role === 'student' ? 'Mã sinh viên' : 'Email hoặc Tên đăng nhập'}
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="text-white/60" size={20} />
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition"
                                    placeholder={role === 'student' ? 'Nhập mã sinh viên' : 'Nhập email hoặc tên đăng nhập'}
                                    required
                                    autoFocus
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-white text-sm font-medium mb-2">
                                Mật khẩu
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="text-white/60" size={20} />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition"
                                    placeholder="Nhập mật khẩu"
                                    required
                                />
                            </div>
                        </div>

                        {/* Submit button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-purple-600 py-3 rounded-lg font-semibold hover:bg-white/90 transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600"></div>
                                    <span>Đang đăng nhập...</span>
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    <span>Đăng nhập</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer info */}
                    <div className="mt-6 text-center text-white/60 text-sm">
                        <Link to="/forgot-password" className="hover:text-white transition">
                            Quên mật khẩu?
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
