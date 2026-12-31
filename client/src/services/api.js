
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

// Fetch details of one call by its call ID
export async function getCallDetails(callId) {
  const response = await fetch(
    `${API_BASE_URL}/calls/${encodeURIComponent(callId)}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch call details");
  }

  return data.call;
}

// Fetch top customer query reasons
export async function getTopReasons() {
  const response = await fetch(
    `${API_BASE_URL}/dashboard/top-reasons`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch top customer query reasons");
  }

  return response.json();
}

// Fetch calls needing follow-up
export async function getFollowUps() {
  const response = await fetch(
    `${API_BASE_URL}/dashboard/follow-ups`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch calls needing follow-up");
  }

  return response.json();
}
