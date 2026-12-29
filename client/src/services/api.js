const API_BASE_URL = "/api";

// Check backend health
export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

// Fetch call history
export async function getCallHistory() {
  const response = await fetch(`${API_BASE_URL}/calls`);

  if (!response.ok) {
    throw new Error("Unable to fetch call history");
  }

  return response.json();
}

// Fetch human handoff requests
export async function getHandoffs() {
  const response = await fetch(`${API_BASE_URL}/handoffs`);

  if (!response.ok) {
    throw new Error("Unable to fetch handoff requests");
  }

  return response.json();
}