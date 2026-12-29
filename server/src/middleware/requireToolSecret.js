const crypto = require("crypto");

function requireToolSecret(req, res, next) {
  const expectedSecret = process.env.TOOL_SECRET;
  const providedSecret = req.get("x-tool-secret");

  // Fail closed if the server secret is missing
  if (!expectedSecret) {
    console.error("TOOL_SECRET is not configured.");

    return res.status(503).json({
      success: false,
      message: "Tool authentication is not configured.",
    });
  }

  if (!providedSecret) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized tool request.",
    });
  }

  const expected = Buffer.from(expectedSecret, "utf8");
  const provided = Buffer.from(providedSecret, "utf8");

  // Compare secrets safely
  if (
    expected.length !== provided.length ||
    !crypto.timingSafeEqual(expected, provided)
  ) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized tool request.",
    });
  }

  next();
}

module.exports = requireToolSecret;