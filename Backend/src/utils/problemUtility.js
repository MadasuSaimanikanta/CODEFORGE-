const axios = require("axios");

const getLanguageById = (lang) => {
  const language = {
    "c++": 54,
    java: 62,
    javascript: 63,
  };

  return language[lang.toLowerCase()];
};

const getJdoodleLanguage = (lang) => {
  const language = {
    cpp: "cpp",
    java: "java",
    javascript: "nodejs",
    python: "python3",
  };

  return language[lang.toLowerCase()];
};

const getVersionIndexByLanguage = (lang) => {
  const versionIndex = {
    cpp: "7",
    java: "6",
    javascript: "7",
    python: "6",
  };

  return versionIndex[lang.toLowerCase()];
};
const submitBatch = async (submissions) => {
  const Results = submissions.map((submission) => {
    const options = {
      method: "POST",
      url: "https://api.jdoodle.com/v1/execute",
      headers: {
        "Content-Type": "application/json",
      },
      data: {
        ...submission,
      },
    };
    async function fetchData() {
      try {
        return await axios.request(options);
      } catch (error) {
        console.error(error);
      }
    }
    return fetchData();
  });
  return await Promise.all(Results);
};

module.exports = { getLanguageById,getJdoodleLanguage, getVersionIndexByLanguage, submitBatch };

//
