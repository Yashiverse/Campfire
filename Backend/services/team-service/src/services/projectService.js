const axios = require("axios");

const getProjectById = async (projectId) => {
  try {
    const response = await axios.get(
      `${process.env.PROJECT_SERVICE_URL}/api/projects/${projectId}`
    );

    return response.data.project;
  } catch (error) {
    const projectError = new Error(
      error.response?.data?.message || "Unable to fetch project details."
    );

    projectError.status = error.response?.status || 500;

    throw projectError;
  }
};

module.exports = {
  getProjectById,
};