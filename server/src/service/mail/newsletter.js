const axios = require("axios");

const subscribeToNewsletter = async (email) => {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);

  if (!apiKey || !Number.isInteger(listId) || listId < 1) {
    throw new Error("Brevo newsletter configuration is incomplete.");
  }

  await axios.post(
    "https://api.brevo.com/v3/contacts",
    {
      email,
      listIds: [listId],
      updateEnabled: true,
    },
    {
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      timeout: 10000,
    },
  );
};

module.exports = { subscribeToNewsletter };
