import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, KeyRound, Eye, EyeOff, CheckCircle } from 'lucide-react';

function ResetPassword() {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    useEffect(() => {
        if (!token) {
            setError('Token không hợp lệ. Vui lòng kiểm tra lại link trong email.');
        }
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(false);

        // Validation
        if (newPassword.length < 6) {
            setError('Mật khẩu mới phải có ít nhất 6 ký tự');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Mật khẩu mới và xác nhận mật khẩu không khớp');
            return;
        }

        if (!token) {
            setError('Token không hợp lệ');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/auth/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    token,
                    newPassword
                })
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);

                // Redirect về login sau 3 giây
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            } else {
                setError(data.error || 'Đặt lại mật khẩu thất bại');
            }
        } catch (err) {
            console.error('Reset password error:', err);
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
                            <KeyRound className="text-white" size={32} />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">Đặt lại mật khẩu</h1>
                        <p className="text-white/80">Nhập mật khẩu mới của bạn</p>
                    </div>

                    {/* Success message */}
                    {success && (
                        <div className="mb-6 bg-green-500/20 border border-green-500/50 text-white px-4 py-4 rounded-lg">
                            <div className="flex items-start gap-3">
                                <CheckCircle size={24} className="flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold mb-1">Đặt lại mật khẩu thành công!</p>
                                    <p className="text-sm text-white/90">
                                        Bạn sẽ được chuyển hướng đến trang đăng nhập trong giây lát...
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    {!success && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Error message */}
                            {error && (
                                <div className="bg-red-500/20 border border-red-500/50 text-white px-4 py-3 rounded-lg">
                                    {error}
                                </div>
                            )}

                            {/* New Password */}
                            <div>
                                <label className="block text-white text-sm font-medium mb-2">
                                    Mật khẩu mới
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="text-white/60" size={20} />
                                    </div>
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition"
                                        placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                                        required
                                        disabled={!token}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/60 hover:text-white transition"
                                    >
                                        {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="block text-white text-sm font-medium mb-2">
                                    Xác nhận mật khẩu mới
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="text-white/60" size={20} />
                                    </div>
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition"
                                        placeholder="Nhập lại mật khẩu mới"
                                        required
                                        disabled={!token}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/60 hover:text-white transition"
                                    >
                                        {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            {/* Submit button */}
                            <button
                                type="submit"
                                disabled={loading || !token}
                                className="w-full bg-white text-purple-600 py-3 rounded-lg font-semibold hover:bg-white/90 transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600"></div>
                                        <span>Đang xử lý...</span>
                                    </>
                                ) : (
                                    <>
                                        <KeyRound size={20} />
                                        <span>Đặt lại mật khẩu</span>
                                    </>
                                )}
                            </button>

                            {/* Back to login */}
                            <div className="text-center">
                                <Link
                                    to="/login"
                                    className="text-white/80 hover:text-white transition text-sm"
                                >
                                    Quay lại đăng nhập
                                </Link>
                            </div>
                        </form>
                    )}

                    {/* Success - Show login link */}
                    {success && (
                        <div className="text-center">
                            <Link
                                to="/login"
                                className="inline-block bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition duration-200"
                            >
                                Đăng nhập ngay
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ResetPassword;
