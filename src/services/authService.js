
import { apiRequest } from "./api";

export function registerUser(userData) {
  return apiRequest("/Auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

export function loginUser(credentials) {
  return apiRequest("/Auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}
