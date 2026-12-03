import { API_BASE_URL } from "../config/api";

const API_URL =`${API_BASE_URL}/api/tracking/admin/vehicles`;

export async function getAdminTracking(signal) {
  const response = await fetch(API_URL, {
    credentials: "include",
    cache: "no-store",
    signal,
  });

  const result = await response.json();

  if (!response.ok || result.success !== true) {
    throw new Error(
      result.message || "Unable to load vehicle tracking"
    );
  }

  return result;
}