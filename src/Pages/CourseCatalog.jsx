
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCourses,
  addCourse,
  updateCourse,
  deleteCourse,
} from "../services/courseService";

const emptyForm = {
  courseCode: "",
  courseName: "",
  department: "",
  duration: "",
  description: "",
};

export default function CourseCatalog() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-slate-600 bg-[#172130] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getCourses();
      const records = Array.isArray(response)
        ? response
        : response?.courses ?? response?.data ?? [];
      setCourses(records);
    } catch (error) {
      setMessage(error.message || "Unable to load courses.");
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      if (editingId !== null) {
        await updateCourse(editingId, form);
        setMessage("Course updated successfully.");
      } else {
        await addCourse(form);
        setMessage("Course added successfully.");
      }

      setSuccess(true);
      resetForm();
      await loadCourses();
    } catch (error) {
      setMessage(error.message || "Unable to save course.");
      setSuccess(false);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(course) {
    setEditingId(course.id);
    setForm({
      courseCode: course.courseCode ?? "",
      courseName: course.courseName ?? "",
      department: course.department ?? "",
      duration: course.duration ?? "",
      description: course.description ?? "",
    });
    setMessage("");
    setSuccess(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      await deleteCourse(id);
      setMessage("Course deleted successfully.");
      setSuccess(true);
      if (editingId === id) resetForm();
      await loadCourses();
    } catch (error) {
      setMessage(error.message || "Unable to delete course.");
      setSuccess(false);
    }
  }

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return courses;

    return courses.filter((course) =>
      [
        course.courseCode,
        course.courseName,
        course.department,
        course.duration,
        course.description,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [courses, search]);

  return (
    <div className="min-h-screen bg-[#172130] p-4 text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="mb-6 text-sm text-slate-400 hover:text-white"
        >
          ← Back to Dashboard
        </button>

        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs text-blue-300">
              CAMPUS NEXUS ERP
            </div>
            <h1 className="text-3xl font-bold sm:text-4xl">
              Course Catalog
            </h1>
            <p className="mt-3 text-sm text-slate-400">
              Create and manage academic courses.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-[#202b3c] p-4">
            <p className="text-sm text-slate-400">Total Courses</p>
            <p className="mt-1 text-3xl font-bold text-blue-400">
              {courses.length}
            </p>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-700 bg-[#202b3c]"
        >
          <div className="border-b border-slate-700 px-5 py-5 sm:px-8">
            <h2 className="text-lg font-semibold">
              {editingId !== null ? "Edit Course" : "Add New Course"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Enter the course details below.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-8">
            <div>
              <label className="mb-2 block text-sm">Course Code *</label>
              <input
                className={inputClass}
                name="courseCode"
                value={form.courseCode}
                onChange={handleChange}
                placeholder="e.g. BTECH-CS"
                maxLength={30}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">Course Name *</label>
              <input
                className={inputClass}
                name="courseName"
                value={form.courseName}
                onChange={handleChange}
                placeholder="e.g. Bachelor of Technology"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">Department *</label>
              <input
                className={inputClass}
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm">Duration *</label>
              <input
                className={inputClass}
                name="duration"
                value={form.duration}
                onChange={handleChange}
                placeholder="e.g. 4 Years"
                maxLength={30}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm">Description</label>
              <textarea
                className={inputClass}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter course description..."
                rows={3}
                maxLength={500}
              />
            </div>
          </div>

          {message && (
            <div
              role="status"
              className={`mx-5 mb-5 rounded-xl border p-3 text-sm sm:mx-8 ${
                success
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
            >
              {message}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-700 bg-[#1c2737] px-5 py-5 sm:flex-row sm:justify-end sm:px-8">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setMessage("");
              }}
              disabled={saving}
              className="rounded-xl border border-slate-600 px-5 py-3 text-sm hover:bg-slate-700"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Course"
                  : "Add Course"}
            </button>
          </div>
        </form>

        <section className="mt-8 rounded-2xl border border-slate-700 bg-[#202b3c] p-5 sm:p-8">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">Course Records</h2>
              <p className="mt-1 text-sm text-slate-400">
                {filteredCourses.length} course(s) found
              </p>
            </div>

            <button
              type="button"
              onClick={loadCourses}
              disabled={loading}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm hover:bg-slate-700"
            >
              ↻ Refresh
            </button>
          </div>

          <input
            className={inputClass}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search course code, name or department..."
            aria-label="Search courses"
          />

          {loading ? (
            <p className="py-8 text-center text-slate-400">
              Loading courses...
            </p>
          ) : filteredCourses.length === 0 ? (
            <p className="py-8 text-center text-slate-400">
              No courses found.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b border-slate-700 text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Code</th>
                    <th className="px-3 py-3">Course Name</th>
                    <th className="px-3 py-3">Department</th>
                    <th className="px-3 py-3">Duration</th>
                    <th className="px-3 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map((course, index) => (
                    <tr
                      key={course.id ?? course.courseCode ?? index}
                      className="border-b border-slate-700/60 hover:bg-slate-700/20"
                    >
                      <td className="px-3 py-4 text-blue-300">
                        {course.courseCode}
                      </td>
                      <td className="px-3 py-4">
                        {course.courseName}
                      </td>
                      <td className="px-3 py-4">
                        {course.department}
                      </td>
                      <td className="px-3 py-4">
                        {course.duration}
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(course)}
                            disabled={course.id == null}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(course.id)}
                            disabled={course.id == null}
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold hover:bg-red-500 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-5 text-center text-xs text-slate-500">
          Campus Nexus ERP · Education Management System
        </p>
      </div>
    </div>
  );
}
