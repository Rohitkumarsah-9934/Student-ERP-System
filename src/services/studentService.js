
import { apiRequest } from "./api";

export const getStudents = () =>
  apiRequest("/Students");

export const addStudent = (student) =>
  apiRequest("/Students", {
    method: "POST",
    body: JSON.stringify(student),
  });

export const updateStudent = (id, student) =>
  apiRequest(`/Students/${id}`, {
    method: "PUT",
    body: JSON.stringify(student),
  });

export const deleteStudent = (id) =>
  apiRequest(`/Students/${id}`, {
    method: "DELETE",
  });
