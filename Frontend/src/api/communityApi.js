import api from "./api";

// Fetch all community posts
export const getCommunityPosts = () => {
  return api.get("/community");
};

// Create a post
export const createCommunityPost = (content, category) => {
  return api.post("/community", { content, category });
};

// Fetch a single post
export const getCommunityPostById = (postId) => {
  return api.get(`/community/${postId}`);
};

// Edit a post
export const updateCommunityPost = (postId, content, category) => {
  return api.put(`/community/${postId}`, { content, category });
};

// Delete a post
export const deleteCommunityPost = (postId) => {
  return api.delete(`/community/${postId}`);
};
