const API_BASE_URL = "/api";

// Check backend health
export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

// Fetch safe dashboard call history
export async function getCallHistory() {
  const response = await fetch(`${API_BASE_URL}/dashboard/calls`);

  if (!response.ok) {
    throw new Error("Unable to fetch call history");
  }

  return response.json();
}

// Fetch safe dashboard handoff information
export async function getHandoffs() {
  const response = await fetch(`${API_BASE_URL}/dashboard/handoffs`);

  if (!response.ok) {
    throw new Error("Unable to fetch handoff requests");
  }

  return response.json();
}