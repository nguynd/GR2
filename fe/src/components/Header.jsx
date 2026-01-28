import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, UserCircle, KeyRound, ChevronDown } from 'lucide-react';
import Hlogo from '../assets/Hlogo.svg';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChangePassword = () => {
    setDropdownOpen(false);
    navigate('/change-password');
  };

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
  };

  return (
    <header className="fixed flex items-center justify-between h-16 px-8 bg-white top-0 left-0 right-0 z-50 shadow-md">
      {/* Left Section: Logo and Text */}
      <div className="flex items-center gap-x-2">
        <img className="h-8 cursor-pointer" src={Hlogo} alt="Logo" />
        <div className="text-[#cf0e23] font-bold text-lg ml-2 cursor-pointer">Hệ thống điểm danh</div>
      </div>

      {/* Right Section: User menu with dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition"
        >
          <UserCircle size={24} className="text-blue-600" />
          <div className="text-left">
            <p className="font-semibold text-sm text-gray-700">{user?.full_name || 'User'}</p>
            <p className="text-xs text-gray-500">{user?.username}</p>
          </div>
          <ChevronDown
            size={18}
            className={`text-gray-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Dropdown menu */}
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
            {/* Change Password */}
            <button
              onClick={handleChangePassword}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              <KeyRound size={18} />
              <span className="font-medium text-sm">Đổi mật khẩu</span>
            </button>

            {/* Divider */}
            <div className="my-1 border-t border-gray-200"></div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition"
            >
              <LogOut size={18} />
              <span className="font-medium text-sm">Đăng xuất</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;