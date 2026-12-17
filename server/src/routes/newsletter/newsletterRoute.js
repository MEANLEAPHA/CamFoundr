const router = require("express").Router();
const Joi = require("joi");
const { newsletterLimiter } = require("../../middleware/rateLimiter");
const { subscribeToNewsletter } = require("../../service/mail/newsletter");

const subscriptionSchema = Joi.object({
  email: Joi.string().trim().email().max(254).required(),
  consent: Joi.boolean().valid(true).required(),
});

router.post("/newsletter/subscribe", newsletterLimiter, async (req, res) => {
  const { error, value } = subscriptionSchema.validate(req.body);

  if (error) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  const listId = Number(process.env.BREVO_LIST_ID);
  if (!process.env.BREVO_API_KEY || !Number.isInteger(listId) || listId < 1) {
    console.error("Newsletter signup unavailable: Brevo API key or list ID is not configured.");
    return res.status(503).json({
      message: "Email signup is temporarily unavailable. Please try again later.",
    });
  }

  try {
    await subscribeToNewsletter(value.email);
    return res.status(200).json({ message: "Thanks for subscribing to CDL updates." });
  } catch (subscriptionError) {
    console.error("Brevo newsletter subscription failed.", {
      status: subscriptionError.response?.status ?? null,
    });
    return res.status(502).json({
      message: "We couldn't complete your subscription. Please try again.",
    });
  }
});

module.exports = router;
