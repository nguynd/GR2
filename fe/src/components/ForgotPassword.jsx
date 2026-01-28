import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';

function ForgotPassword() {
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username })
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setUsername('');
            } else {
                setError(data.error || 'Có lỗi xảy ra');
            }
        } catch (err) {
            console.error('Forgot password error:', err);
            setError('Lỗi kết nối server');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4">
            <div className="w-full max-w-md">
                {/* Card */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
                            <Mail className="text-white" size={32} />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">Quên mật khẩu?</h1>
                        <p className="text-white/80">Nhập tên đăng nhập hoặc email để đặt lại mật khẩu</p>
                    </div>

                    {/* Success message */}
                    {success && (
                        <div className="mb-6 bg-green-500/20 border border-green-500/50 text-white px-4 py-4 rounded-lg">
                            <div className="flex items-start gap-3">
                                <CheckCircle size={24} className="flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold mb-1">Email đã được gửi!</p>
                                    <p className="text-sm text-white/90">
                                        Nếu tài khoản tồn tại, một email chứa hướng dẫn đặt lại mật khẩu đã được gửi.
                                        Vui lòng kiểm tra hộp thư của bạn.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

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
                                Tên đăng nhập hoặc Email
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="text-white/60" size={20} />
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition"
                                    placeholder="Nhập tên đăng nhập hoặc email"
                                    required
                                    autoFocus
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
                                    <span>Đang gửi...</span>
                                </>
                            ) : (
                                <>
                                    <Mail size={20} />
                                    <span>Gửi email đặt lại</span>
                                </>
                            )}
                        </button>

                        {/* Back to login */}
                        <div className="text-center">
                            <Link
                                to="/login"
                                className="text-white/80 hover:text-white transition text-sm inline-flex items-center gap-2"
                            >
                                <ArrowLeft size={16} />
                                <span>Quay lại đăng nhập</span>
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
