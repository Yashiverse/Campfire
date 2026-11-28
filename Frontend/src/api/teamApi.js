
import api from "./api";

// Send a join request to a project
export const sendJoinRequest = (projectId, message = "") => {
  return api.post(`/join-requests/projects/${projectId}`, { message });
};

// Get requests received for a project owned by the logged-in user
export const getProjectJoinRequests = (projectId) => {
  return api.get(`/join-requests/project/${projectId}`);
};

// Get all join requests sent by the logged-in user
export const getMyJoinRequests = () => {
  return api.get(`/join-requests/me`);
};

// Accept a join request
export const acceptJoinRequest = (requestId) => {
  return api.patch(`/join-requests/${requestId}/accept`);
};

// Reject a join request
export const rejectJoinRequest = (requestId) => {
  return api.patch(`/join-requests/${requestId}/reject`);
};

// Fetch team members of a project
export const getProjectTeam = (projectId) => {
  return api.get(`/teams/project/${projectId}`);
};
