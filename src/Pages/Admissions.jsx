
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  addAdmission,
  getAdmissions,
} from "../services/admissionService";

// Initial form values
const createInitialForm = () => ({
  admissionNumber: "",
  fullName: "",
  email: "",
  phone: "",
  course: "",
  department: "",
  semester: "",
  admissionDate: new Date().toISOString().slice(0, 10),
});

// Text input fields
const fields = [
  {
    name: "admissionNumber",
    label: "Admission Number",
    placeholder: "e.g. ADM2026001",
    icon: "▤",
    maxLength: 30,
  },
  {
    name: "fullName",
    label: "Student Full Name",
    placeholder: "Enter student's full name",
    icon: "♙",
    maxLength: 100,
  },
  {
    name: "email",
    label: "Email Address",
    placeholder: "student@example.com",
    type: "email",
    icon: "✉",
    maxLength: 150,
  },
  {
    name: "phone",
    label: "Phone Number",
    placeholder: "Enter phone number",
    type: "tel",
    icon: "☎",
    maxLength: 20,
  },
  {
    name: "course",
    label: "Course",
    placeholder: "e.g. B.Tech",
    icon: "▣",
    maxLength: 100,
  },
  {
    name: "department",
    label: "Department",
    placeholder: "e.g. Computer Science",
    icon: "▥",
    maxLength: 100,
  },
];

// Normalize API response
function normalizeAdmissions(response) {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.admissions)) {
    return response.admissions;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.students)) {
    return response.students;
  }

  return [];
}

export default function Admissions() {
  const navigate = useNavigate();

  const [form, setForm] = useState(createInitialForm);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const [admissions, setAdmissions] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState("");

  const inputClass =
    "w-full rounded-xl border border-slate-600/80 bg-[#172130] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  // Load admission records
  const loadAdmissions = useCallback(async () => {
    setLoadingList(true);
    setListError("");

    try {
      const response = await getAdmissions();
      setAdmissions(normalizeAdmissions(response));
    } catch (error) {
      setListError(
        error.message || "Unable to load admission records."
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadAdmissions();
  }, [loadAdmissions]);

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Submit admission form
  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setSuccess(false);

    // Frontend validation
    if (!form.semester) {
      setMessage("Please select a semester.");
      return;
    }

    setSaving(true);

    try {
      const admissionData = {
        ...form,
        semester: String(form.semester),
        admissionDate: `${form.admissionDate}T00:00:00`,
      };

      await addAdmission(admissionData);

      setSuccess(true);
      setMessage("Admission record saved successfully.");

      setForm(createInitialForm());

      // Refresh records after successful save
      await loadAdmissions();
    } catch (error) {
      setSuccess(false);
      setMessage(
        error.message ||
          "Unable to save admission. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  // Search admission records
  const filteredAdmissions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return admissions;

    return admissions.filter((item) =>
      [
        item.admissionNumber,
        item.fullName,
        item.email,
        item.phone,
        item.course,
        item.department,
        item.semester,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
  }, [admissions, search]);

  return (
    <div className="min-h-screen bg-[#172130] p-4 text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <span>←</span> Back to Dashboard
        </button>

        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              CAMPUS NEXUS ERP
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Admissions
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Register students and manage admission records.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-[#202b3c] p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-2xl text-blue-400">
              ♙
            </div>

            <div>
              <p className="text-sm font-semibold">
                Student Registration
              </p>

              <p className="mt-1 text-xs text-slate-400">
                New student record
              </p>
            </div>
          </div>
        </header>

        {/* Admission Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-700/80 bg-[#202b3c] shadow-2xl shadow-black/10"
        >
          <div className="border-b border-slate-700/80 px-5 py-5 sm:px-8">
            <h2 className="text-lg font-semibold">
              New Admission
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Fields marked with * are required.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-6 p-5 sm:grid-cols-2 sm:p-8">

            {/* Text Fields */}
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-medium text-slate-200"
                >
                  <span className="mr-2 text-blue-400">
                    {field.icon}
                  </span>

                  {field.label}{" "}
                  <span className="text-blue-400">*</span>
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type || "text"}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  required
                  maxLength={field.maxLength}
                  className={inputClass}
                />
              </div>
            ))}

            {/* Semester Dropdown */}
            <div>
              <label
                htmlFor="semester"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                <span className="mr-2 text-blue-400">▦</span>
                Semester <span className="text-blue-400">*</span>
              </label>

              <select
                id="semester"
                name="semester"
                value={form.semester}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select Semester</option>

                {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                  <option key={number} value={number}>
                    Semester {number}
                  </option>
                ))}
              </select>
            </div>

            {/* Admission Date */}
            <div>
              <label
                htmlFor="admissionDate"
                className="mb-2 block text-sm font-medium text-slate-200"
              >
                <span className="mr-2 text-blue-400">▦</span>
                Admission Date{" "}
                <span className="text-blue-400">*</span>
              </label>

              <input
                id="admissionDate"
                name="admissionDate"
                type="date"
                value={form.admissionDate}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Success / Error Message */}
          {message && (
            <div
              role="status"
              className={`mx-5 mb-5 rounded-xl border p-4 text-sm sm:mx-8 ${
                success
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
            >
              <span className="mr-2">
                {success ? "✓" : "!"}
              </span>

              {message}
            </div>
          )}

          {/* Form Buttons */}
          <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-700/80 bg-[#1c2737] px-5 py-5 sm:flex-row sm:items-center sm:px-8">
            <p className="text-xs text-slate-500">
              Please verify the details before submitting.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setForm(createInitialForm());
                  setMessage("");
                  setSuccess(false);
                }}
                disabled={saving}
                className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
              >
                Reset Form
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving Admission..."
                  : "Submit Admission →"}
              </button>
            </div>
          </div>
        </form>

        {/* Admission Records */}
        <section className="mt-8 rounded-2xl border border-slate-700 bg-[#202b3c] p-5 sm:p-8">

          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">
                Admission Records
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {search.trim()
                  ? `${filteredAdmissions.length} matching record(s)`
                  : `${admissions.length} total record(s)`}
              </p>
            </div>

            <button
              type="button"
              onClick={loadAdmissions}
              disabled={loadingList}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm transition hover:bg-slate-700 disabled:opacity-50"
            >
              {loadingList ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          {/* Search */}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, admission number, email, course..."
            aria-label="Search admission records"
            className={inputClass}
          />

          {/* Loading */}
          {loadingList ? (
            <p className="py-8 text-center text-slate-400">
              Loading admissions...
            </p>
          ) : listError ? (
            <div className="py-8 text-center">
              <p className="text-sm text-red-300">
                {listError}
              </p>

              <button
                type="button"
                onClick={loadAdmissions}
                className="mt-3 rounded-lg border border-slate-600 px-4 py-2 text-sm hover:bg-slate-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredAdmissions.length === 0 ? (
            <p className="py-8 text-center text-slate-400">
              {search.trim()
                ? "No matching admission records found."
                : "No admission records available yet."}
            </p>
          ) : (
            /* Records Table */
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">

                <thead className="border-b border-slate-700 text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Admission No.</th>
                    <th className="px-3 py-3">Student Name</th>
                    <th className="px-3 py-3">Email</th>
                    <th className="px-3 py-3">Phone</th>
                    <th className="px-3 py-3">Course</th>
                    <th className="px-3 py-3">Department</th>
                    <th className="px-3 py-3">Semester</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAdmissions.map((item, index) => (
                    <tr
                      key={
                        item.id ??
                        item.admissionNumber ??
                        `${item.email}-${index}`
                      }
                      className="border-b border-slate-700/60 transition hover:bg-slate-700/20"
                    >
                      <td className="px-3 py-4 font-medium text-blue-300">
                        {item.admissionNumber || "—"}
                      </td>

                      <td className="px-3 py-4">
                        {item.fullName || "—"}
                      </td>

                      <td className="px-3 py-4">
                        {item.email || "—"}
                      </td>

                      <td className="px-3 py-4">
                        {item.phone || "—"}
                      </td>

                      <td className="px-3 py-4">
                        {item.course || "—"}
                      </td>

                      <td className="px-3 py-4">
                        {item.department || "—"}
                      </td>

                      <td className="px-3 py-4">
                        {item.semester != null
                          ? `Semester ${item.semester}`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Footer */}
        <p className="mt-5 text-center text-xs text-slate-500">
          Campus Nexus ERP · Education Management System
        </p>
      </div>
    </div>
  );
}
