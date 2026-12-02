
import { apiRequest } from "./api";

export const getCourses = () =>
  apiRequest("/Courses");

export const addCourse = (course) =>
  apiRequest("/Courses", {
    method: "POST",
    body: JSON.stringify(course),
  });


export const updateCourse = (id, course) =>
  apiRequest(`/Courses/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      ...course,
      id: Number(id),
    }),
  });


export const deleteCourse = (id) =>
  apiRequest(`/Courses/${id}`, {
    method: "DELETE",
  });
