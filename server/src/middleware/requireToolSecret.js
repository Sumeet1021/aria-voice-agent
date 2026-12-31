const crypto = require("crypto");

function requireToolSecret(req, res, next) {
  console.log("Tool authentication request received:", {
    method: req.method,
    path: req.originalUrl,
    hasToolSecretHeader: Boolean(req.get("x-tool-secret")),
  });

  const expectedSecret = process.env.TOOL_SECRET;
  const providedSecret = req.get("x-tool-secret");

  if (!expectedSecret) {
    console.error("TOOL_SECRET is not configured.");

    return res.status(503).json({
      success: false,
      message: "Tool authentication is not configured.",
    });
  }

  if (!providedSecret) {
    console.log("Tool authentication failed: Header missing.");

    return res.status(401).json({
      success: false,
      message: "Unauthorized tool request.",
    });
  }

  const expected = Buffer.from(expectedSecret, "utf8");
  const provided = Buffer.from(providedSecret, "utf8");

  if (
    expected.length !== provided.length ||
    !crypto.timingSafeEqual(expected, provided)
  ) {
    console.log("Tool authentication failed: Secret mismatch.");

    return res.status(401).json({
      success: false,
      message: "Unauthorized tool request.",
    });
  }

  console.log("Tool authentication successful.");
  next();
}

module.exports = requireToolSecret;