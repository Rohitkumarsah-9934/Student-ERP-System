
import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  CheckCircle2,
  XCircle,
  Download,
  Filter,
  ClipboardCheck,
} from "lucide-react";

import { getStudents } from "../services/studentService";

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load students from database
  useEffect(() => {
    async function loadStudents() {
      try {
        setLoading(true);
        setError("");

        const data = await getStudents();
        setStudents(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Students load nahi ho paaye.");
      } finally {
        setLoading(false);
      }
    }

    loadStudents();
  }, []);

  // Get attendance status
  const getStatus = (id) => {
    return attendance[selectedDate]?.[id] || "Not Marked";
  };

  // Update individual attendance
  const updateStatus = (id, status) => {
    setAttendance((prev) => ({
      ...prev,
      [selectedDate]: {
        ...(prev[selectedDate] || {}),
        [id]: status,
      },
    }));
  };

  // Mark all students
  const markAll = (status) => {
    const records = {};

    students.forEach((student) => {
      records[student.id] = status;
    });

    setAttendance((prev) => ({
      ...prev,
      [selectedDate]: {
        ...(prev[selectedDate] || {}),
        ...records,
      },
    }));
  };

  // Calculate daily statistics
  const counts = useMemo(() => {
    const statuses = students.map(
      (student) =>
        attendance[selectedDate]?.[student.id] || "Not Marked"
    );

    return {
      total: students.length,
      present: statuses.filter((s) => s === "Present").length,
      absent: statuses.filter((s) => s === "Absent").length,
      late: statuses.filter((s) => s === "Late").length,
      pending: statuses.filter((s) => s === "Not Marked").length,
    };
  }, [students, attendance, selectedDate]);

  const marked = counts.present + counts.absent + counts.late;

  // Present + Late attendance percentage
  const percentage = counts.total
    ? Math.round(
        ((counts.present + counts.late) / counts.total) * 100
      )
    : 0;

  // Search and filter
  const filteredStudents = students.filter((student) => {
    const status = getStatus(student.id);

    const matchesSearch =
      (student.fullName || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (student.admissionNumber || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || status === filter;

    return matchesSearch && matchesFilter;
  });

  // Download daily CSV report
  const downloadReport = () => {
    const rows = [
      ["Date", "Admission Number", "Student Name", "Course", "Department", "Status"],
      ...students.map((student) => [
        selectedDate,
        student.admissionNumber || "",
        student.fullName || "",
        student.course || "",
        student.department || "",
        getStatus(student.id),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((cell) =>
          `"${String(cell).replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Attendance-${selectedDate}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Students",
      value: counts.total,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Present",
      value: counts.present,
      icon: UserCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Absent",
      value: counts.absent,
      icon: UserX,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
    {
      title: "Late",
      value: counts.late,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
  ];

  const statusStyle = (status) => {
    if (status === "Present")
      return "bg-emerald-500/10 text-emerald-400";

    if (status === "Absent")
      return "bg-red-500/10 text-red-400";

    if (status === "Late")
      return "bg-amber-500/10 text-amber-400";

    return "bg-slate-500/10 text-slate-400";
  };

  return (
    <div className="min-h-screen bg-[#1b2432] text-slate-100 p-4 sm:p-6 lg:p-7">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Attendance Management
          </h1>

          <p className="text-slate-400 mt-2 text-sm">
            Manage and track daily student attendance
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 bg-[#242f40] border border-slate-700 rounded-lg px-3 py-2.5">
            <CalendarDays size={19} className="text-blue-400" />

            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-sm outline-none w-full"
            />
          </div>

          <button
            onClick={downloadReport}
            disabled={students.length === 0}
            className="flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2.5 rounded-lg"
          >
            <Download size={18} />
            Download Report
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 mb-5">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="bg-[#242f40] rounded-xl p-10 text-center text-slate-400">
          Loading students...
        </div>
      ) : (
        <>
          {/* STATISTICS */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5 mb-6">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="bg-[#242f40] border border-slate-700 rounded-xl p-4 sm:p-5"
                >
                  <div className="flex justify-between items-center gap-2">
                    <p className="text-slate-400 text-xs sm:text-sm">
                      {stat.title}
                    </p>

                    <div className={`${stat.bg} ${stat.color} p-2 rounded-lg`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <h2 className={`text-2xl sm:text-3xl font-bold mt-4 ${stat.color}`}>
                    {stat.value}
                  </h2>
                </div>
              );
            })}
          </div>

          {/* OVERVIEW */}
          <div className="bg-[#242f40] border border-slate-700 rounded-xl p-4 sm:p-6 mb-6">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="text-lg font-bold">
                  Daily Attendance Overview
                </h2>

                <p className="text-slate-400 text-sm mt-1">
                  Date: {selectedDate}
                </p>
              </div>

              <span className="text-2xl font-bold text-emerald-400">
                {percentage}%
              </span>
            </div>

            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-500"
                style={{ width: `${counts.total ? counts.present / counts.total * 100 : 0}%` }}
              />

              <div
                className="bg-amber-400"
                style={{ width: `${counts.total ? counts.late / counts.total * 100 : 0}%` }}
              />

              <div
                className="bg-red-500"
                style={{ width: `${counts.total ? counts.absent / counts.total * 100 : 0}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-4 mt-4 text-xs sm:text-sm text-slate-400">
              <span>Present: {counts.present}</span>
              <span>Late: {counts.late}</span>
              <span>Absent: {counts.absent}</span>
              <span>Pending: {counts.pending}</span>
            </div>

            <div className="border-t border-slate-700 mt-5 pt-4 flex flex-wrap gap-5 text-sm">
              <p className="text-slate-400">
                Marked: <span className="text-white">{marked}</span>
              </p>

              <p className="text-slate-400">
                Remaining: <span className="text-amber-400">{counts.pending}</span>
              </p>

              <p className="text-slate-400">
                Attendance: <span className="text-emerald-400">{percentage}%</span>
              </p>
            </div>
          </div>

          {/* STUDENT ATTENDANCE */}
          <div className="bg-[#242f40] border border-slate-700 rounded-xl p-4 sm:p-6">

            <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold">
                  Student Attendance
                </h2>

                <p className="text-slate-400 text-sm mt-1">
                  Total registered students: {students.length}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => markAll("Present")}
                  disabled={students.length === 0}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3 py-2.5 rounded-lg text-sm"
                >
                  All Present
                </button>

                <button
                  onClick={() => markAll("Absent")}
                  disabled={students.length === 0}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-50 px-3 py-2.5 rounded-lg text-sm"
                >
                  All Absent
                </button>
              </div>
            </div>

            {/* SEARCH */}
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div className="flex items-center gap-2 bg-[#1b2432] border border-slate-700 rounded-lg px-3 flex-1">
                <Search size={18} className="text-slate-400" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or admission number..."
                  className="bg-transparent py-3 w-full outline-none text-sm"
                />
              </div>

              <div className="flex items-center gap-2 bg-[#1b2432] border border-slate-700 rounded-lg px-3">
                <Filter size={17} className="text-slate-400" />

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="bg-transparent py-3 outline-none text-sm w-full"
                >
                  <option value="All">All Status</option>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                  <option value="Not Marked">Not Marked</option>
                </select>
              </div>
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-sm">
                    <th className="p-4">Admission No.</th>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => {
                    const status = getStatus(student.id);

                    return (
                      <tr key={student.id} className="border-b border-slate-700/70 hover:bg-slate-700/20">
                        <td className="p-4 text-slate-400">
                          {student.admissionNumber}
                        </td>

                        <td className="p-4 font-medium">
                          {student.fullName}
                        </td>

                        <td className="p-4 text-slate-400">
                          {student.course}
                        </td>

                        <td className="p-4 text-slate-400">
                          {student.department}
                        </td>

                        <td className="p-4">
                          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusStyle(status)}`}>
                            {status}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateStatus(student.id, "Present")}
                              title="Present"
                              className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400"
                            >
                              <CheckCircle2 size={19} />
                            </button>

                            <button
                              onClick={() => updateStatus(student.id, "Absent")}
                              title="Absent"
                              className="p-2 rounded-lg bg-red-500/10 text-red-400"
                            >
                              <XCircle size={19} />
                            </button>

                            <button
                              onClick={() => updateStatus(student.id, "Late")}
                              title="Late"
                              className="p-2 rounded-lg bg-amber-500/10 text-amber-400"
                            >
                              <Clock size={19} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="md:hidden space-y-3">
              {filteredStudents.map((student) => {
                const status = getStatus(student.id);

                return (
                  <div
                    key={student.id}
                    className="bg-[#1b2432] border border-slate-700 rounded-xl p-4"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-semibold">
                          {student.fullName}
                        </h3>

                        <p className="text-xs text-slate-400 mt-1">
                          {student.admissionNumber}
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          {student.course} · {student.department}
                        </p>
                      </div>

                      <span className={`px-2 py-1 rounded-full text-xs ${statusStyle(status)}`}>
                        {status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <button
                        onClick={() => updateStatus(student.id, "Present")}
                        className="flex flex-col items-center gap-1 bg-emerald-500/10 text-emerald-400 rounded-lg py-2 text-xs"
                      >
                        <CheckCircle2 size={18} />
                        Present
                      </button>

                      <button
                        onClick={() => updateStatus(student.id, "Absent")}
                        className="flex flex-col items-center gap-1 bg-red-500/10 text-red-400 rounded-lg py-2 text-xs"
                      >
                        <XCircle size={18} />
                        Absent
                      </button>

                      <button
                        onClick={() => updateStatus(student.id, "Late")}
                        className="flex flex-col items-center gap-1 bg-amber-500/10 text-amber-400 rounded-lg py-2 text-xs"
                      >
                        <Clock size={18} />
                        Late
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredStudents.length === 0 && (
              <div className="text-center py-10 text-slate-400">
                <ClipboardCheck size={35} className="mx-auto mb-3 opacity-50" />

                {students.length === 0
                  ? "Abhi koi student add nahi kiya gaya hai."
                  : "No students found."}
              </div>
            )}

            <p className="text-xs text-slate-400 mt-5">
              Showing {filteredStudents.length} of {students.length} students
            </p>
          </div>
        </>
      )}
    </div>
  );
}
