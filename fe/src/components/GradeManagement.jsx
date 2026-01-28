import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import {
    getGradesByClass,
    createGrade,
    updateGrade,
    getGradeConfig,
    updateGradeConfig,
} from "../services/gradeAPI";
import { getClassById } from "../services/studentAPI";
import { ArrowLeft } from "lucide-react";

export default function GradeManagement() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [className, setClassName] = useState("");
    const [classCode, setClassCode] = useState("");
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("grades"); // 'config' hoặc 'grades'
    const [grades, setGrades] = useState([]);
    const [config, setConfig] = useState({ midterm_weight: 40, final_weight: 60 });
    const [configForm, setConfigForm] = useState({ midterm_weight: 40, final_weight: 60 });

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [classData, gradesData, configData] = await Promise.all([
                getClassById(id),
                getGradesByClass(id),
                getGradeConfig(id),
            ]);

            console.log("Grades data from API:", gradesData);
            console.log("Config data:", configData);

            setClassName(classData.class_name);
            setClassCode(classData.class_code);
            setGrades(gradesData);
            setConfig(configData);
            setConfigForm(configData);
        } catch (err) {
            console.error("Lỗi khi tải dữ liệu:", err);
            Swal.fire("Lỗi", "Không thể tải dữ liệu điểm", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleConfigSubmit = async (e) => {
        e.preventDefault();

        const midterm = parseFloat(configForm.midterm_weight);
        const final = parseFloat(configForm.final_weight);

        if (midterm + final !== 100) {
            Swal.fire("Lỗi", `Tổng trọng số phải bằng 100%\nHiện tại: ${midterm}% + ${final}% = ${midterm + final}%`, "error");
            return;
        }

        try {
            await updateGradeConfig(id, configForm);
            Swal.fire("Thành công", "Đã cập nhật cấu hình trọng số", "success");
            await fetchData();
        } catch (err) {
            Swal.fire("Lỗi", err.response?.data?.error || "Không thể cập nhật cấu hình", "error");
        }
    };

    const handleGradeChange = async (studentsId, gradeType, value) => {
        if (!value || value.trim() === "") {
            return; // Không làm gì nếu ô trống
        }

        const score = parseFloat(value);

        if (isNaN(score) || score < 0 || score > 10) {
            Swal.fire("Lỗi", "Điểm phải từ 0 đến 10", "error");
            return;
        }

        try {
            await createGrade({
                students_id: studentsId,
                class_id: id,
                grade_type: gradeType,
                score: score,
            });

            await fetchData();
        } catch (err) {
            Swal.fire("Lỗi", "Không thể cập nhật điểm", "error");
            console.error(err);
        }
    };

    const exportToExcel = () => {
        const exportData = grades.map((g, index) => ({
            "STT": index + 1,
            "MSSV": g.student_id,
            "Họ tên": g.name,
            "Điểm GK": g.midterm_score || "",
            "Điểm Bonus": g.bonus_score || "",
            "Điểm CC": g.attendance_score,
            "Điểm QT": typeof g.process_grade === 'number' ? g.process_grade.toFixed(2) : "",
            "Overflow": g.overflow > 0 ? g.overflow.toFixed(2) : "",
            "Điểm CK gốc": g.final_score || "",
            "CK điều chỉnh": typeof g.adjusted_final_score === 'number' ? g.adjusted_final_score.toFixed(2) : "",
            "Điểm TK": typeof g.final_grade === 'number' ? g.final_grade.toFixed(2) : "",
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Bảng điểm");
        XLSX.writeFile(wb, `BangDiem_${classCode}.xlsx`);
    };

    const getAttendanceTooltip = (absentCount) => {
        if (absentCount === 0) return "Đi đủ: +1 điểm";
        if (absentCount <= 2) return `Vắng ${absentCount} buổi: 0 điểm`;
        if (absentCount <= 4) return `Vắng ${absentCount} buổi: -1 điểm`;
        return `Vắng ${absentCount} buổi: -2 điểm`;
    };

    if (loading) {
        return <div className="pt-20 p-6 ml-64">Đang tải dữ liệu...</div>;
    }

    return (
        <div className="pt-20 p-6 ml-64">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="mr-4 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700"
                        title="Quay lại"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-2xl font-bold">
                        Quản lý điểm - {className} ({classCode})
                    </h1>
                </div>
                {activeTab === "grades" && (
                    <button
                        onClick={exportToExcel}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                        📊 Xuất Excel
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-4 border-b">
                <button
                    onClick={() => setActiveTab("config")}
                    className={`px-6 py-3 font-medium transition-colors ${activeTab === "config"
                        ? "border-b-2 border-blue-600 text-blue-600"
                        : "text-gray-600 hover:text-blue-600"
                        }`}
                >
                    ⚙️ Cấu hình trọng số
                </button>
                <button
                    onClick={() => setActiveTab("grades")}
                    className={`px-6 py-3 font-medium transition-colors ${activeTab === "grades"
                        ? "border-b-2 border-blue-600 text-blue-600"
                        : "text-gray-600 hover:text-blue-600"
                        }`}
                >
                    📝 Bảng điểm
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === "config" && (
                <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
                    <h2 className="text-xl font-semibold mb-4">Cấu hình trọng số điểm</h2>
                    <form onSubmit={handleConfigSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Trọng số điểm quá trình (Giữa kỳ + Chuyên cần) %
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="100"
                                value={configForm.midterm_weight}
                                onChange={(e) =>
                                    setConfigForm({ ...configForm, midterm_weight: parseFloat(e.target.value) })
                                }
                                className="w-full p-2 border rounded"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Trọng số điểm cuối kỳ %
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="100"
                                value={configForm.final_weight}
                                onChange={(e) =>
                                    setConfigForm({ ...configForm, final_weight: parseFloat(e.target.value) })
                                }
                                className="w-full p-2 border rounded"
                                required
                            />
                        </div>
                        <div className="bg-blue-50 p-3 rounded">
                            <p className="text-sm text-blue-800">
                                <strong>Tổng:</strong> {parseFloat(configForm.midterm_weight) + parseFloat(configForm.final_weight)}%
                                {parseFloat(configForm.midterm_weight) + parseFloat(configForm.final_weight) === 100 ? " ✅" : " ❌ (Phải bằng 100%)"}
                            </p>
                        </div>
                        <button
                            type="submit"
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            💾 Lưu cấu hình
                        </button>
                    </form>
                </div>
            )}

            {activeTab === "grades" && (
                <div className="bg-white rounded-lg shadow overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-3 py-2 text-left">STT</th>
                                <th className="px-3 py-2 text-left">MSSV</th>
                                <th className="px-3 py-2 text-left">Họ tên</th>
                                <th className="px-3 py-2 text-center">Điểm GK</th>
                                <th className="px-3 py-2 text-center">Điểm Bonus</th>
                                <th className="px-3 py-2 text-center" title="Điểm chuyên cần">
                                    Điểm CC
                                </th>
                                <th className="px-3 py-2 text-center">Điểm QT</th>
                                <th className="px-3 py-2 text-center">Điểm CK</th>
                                <th className="px-3 py-2 text-center">Điểm TK</th>
                            </tr>
                        </thead>
                        <tbody>
                            {grades.map((g, index) => (
                                <tr key={g.students_id} className="border-b hover:bg-gray-50">
                                    <td className="px-3 py-2">{index + 1}</td>
                                    <td className="px-3 py-2">{g.student_id}</td>
                                    <td className="px-3 py-2">{g.name}</td>
                                    <td className="px-3 py-2 text-center">
                                        <input
                                            key={`midterm-${g.students_id}-${g.midterm_score}`}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="10"
                                            defaultValue={g.midterm_score || ""}
                                            onBlur={(e) =>
                                                handleGradeChange(g.students_id, "midterm", e.target.value)
                                            }
                                            className="w-20 p-1 border rounded text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            placeholder="--"
                                        />
                                    </td>
                                    <td className="px-3 py-2 text-center">
                                        <input
                                            key={`bonus-${g.students_id}-${g.bonus_score}`}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="10"
                                            defaultValue={g.bonus_score || ""}
                                            onBlur={(e) =>
                                                handleGradeChange(g.students_id, "bonus", e.target.value)
                                            }
                                            className="w-20 p-1 border rounded text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            placeholder="--"
                                        />
                                    </td>
                                    <td
                                        className="px-3 py-2 text-center font-semibold"
                                        title={getAttendanceTooltip(g.absent_count)}
                                    >
                                        <span className={g.attendance_score > 0 ? "text-green-600" : g.attendance_score < 0 ? "text-red-600" : ""}>
                                            {g.attendance_score > 0 ? `+${g.attendance_score}` : g.attendance_score}
                                        </span>
                                    </td>
                                    <td
                                        className="px-3 py-2 text-center bg-blue-50 font-semibold"
                                        title={g.overflow > 0 ? `Tràn: +${g.overflow.toFixed(2)} điểm cộng vào CK` : 'Điểm quá trình'}
                                    >
                                        {typeof g.process_grade === 'number' ? g.process_grade.toFixed(2) : '--'}
                                        {g.overflow > 0 && <span className="ml-1 text-orange-600">⚡</span>}
                                    </td>
                                    <td className="px-3 py-2 text-center">
                                        <input
                                            key={`final-${g.students_id}-${g.final_score}`}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="10"
                                            defaultValue={g.final_score || ""}
                                            onBlur={(e) =>
                                                handleGradeChange(g.students_id, "final", e.target.value)
                                            }
                                            className="w-20 p-1 border rounded text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            placeholder="--"
                                        />
                                    </td>
                                    <td className="px-3 py-2 text-center bg-yellow-50 font-bold text-lg">
                                        {typeof g.final_grade === 'number' ? g.final_grade.toFixed(2) : '--'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="p-4 bg-gray-50 border-t">
                        <h3 className="font-semibold mb-2">📋 Quy tắc tính điểm:</h3>
                        <ul className="text-sm space-y-1 text-gray-700">
                            <li>• <strong>Điểm CC (Chuyên cần):</strong> Vắng 0 buổi = +1 | Vắng 1-2 = 0 | Vắng 3-4 = -1 | Vắng 5+ = -2</li>
                            <li>• <strong>Điểm QT (Quá trình):</strong> min(10, Điểm GK + Điểm CC + Điểm Bonus) - Tối đa 10 điểm</li>
                            <li>• <strong>⚡ Overflow:</strong> Nếu GK+CC+Bonus {'>'}10, phần vượt sẽ cộng vào Điểm CK</li>
                            <li>• <strong>Điểm TK (Tổng kết):</strong> Điểm QT × {config.midterm_weight}% + Điểm CK (đã điều chỉnh) × {config.final_weight}%</li>
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
}
