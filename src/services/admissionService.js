
import { apiRequest } from "./api";

export const getAdmissions = () =>
  apiRequest("/Admissions");

export const addAdmission = (admission) =>
  apiRequest("/Admissions", {
    method: "POST",
    body: JSON.stringify(admission),
  });
