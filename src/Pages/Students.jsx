
import { useEffect, useState } from "react";
import {
  getStudents,
  addStudent,
  deleteStudent,
} from "../services/studentService";

const emptyForm = {
  admissionNumber: "",
  fullName: "",
  email: "",
  phone: "",
  course: "",
  department: "",
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadStudents() {
    setLoading(true);
    setError("");

    try {
      const data = await getStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Students load nahi ho paaye.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await addStudent({
        ...form,
        admissionDate: new Date().toISOString().slice(0, 10),
      });

      setForm(emptyForm);
      setMessage("Student successfully add ho gaya.");
      await loadStudents();
    } catch (err) {
      setError(err.message || "Student add nahi ho paaya.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Kya aap is student ko delete karna chahte hain?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await deleteStudent(id);
      setMessage("Student delete ho gaya.");
      await loadStudents();
    } catch (err) {
      setError(err.message || "Student delete nahi ho paaya.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold text-slate-800">
            Student Management
          </h1>
          <p className="mt-2 text-slate-500">
            Students ka record add aur manage karein.
          </p>
        </header>

        {error && (
          <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-slate-800">
            Add New Student
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <input
              name="admissionNumber"
              placeholder="Admission Number"
              value={form.admissionNumber}
              onChange={handleChange}
              maxLength={30}
              required
              className="rounded-lg border p-3"
            />

            <input
              name="fullName"
              placeholder="Full Name"
              value={form.fullName}
              onChange={handleChange}
              maxLength={100}
              required
              className="rounded-lg border p-3"
            />

            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              maxLength={150}
              required
              className="rounded-lg border p-3"
            />

            <input
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={handleChange}
              maxLength={20}
              className="rounded-lg border p-3"
            />

            <input
              name="course"
              placeholder="Course (e.g. B.Tech)"
              value={form.course}
              onChange={handleChange}
              maxLength={100}
              required
              className="rounded-lg border p-3"
            />

            <input
              name="department"
              placeholder="Department"
              value={form.department}
              onChange={handleChange}
              maxLength={100}
              required
              className="rounded-lg border p-3"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60 sm:col-span-2 lg:col-span-3"
            >
              {saving ? "Saving..." : "Add Student"}
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-xl font-semibold text-slate-800">
              Students List
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Total students: {students.length}
            </p>
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">Loading students...</p>
          ) : students.length === 0 ? (
            <p className="p-6 text-slate-500">Abhi koi student nahi hai.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Admission No.</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-t">
                      <td className="p-4">{student.admissionNumber}</td>
                      <td className="p-4">{student.fullName}</td>
                      <td className="p-4">{student.email}</td>
                      <td className="p-4">{student.course}</td>
                      <td className="p-4">{student.department}</td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => handleDelete(student.id)}
                          className="rounded-md bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
