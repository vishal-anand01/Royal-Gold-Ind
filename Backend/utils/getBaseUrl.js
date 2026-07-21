module.exports = function getBaseUrl(req) {
  const host = req.get("host");

  // Localhost ke liye HTTP use hoga
  if (host.includes("localhost") || host.includes("127.0.0.1")) {
    return `http://${host}`;
  }

  // Live server me always HTTPS
  return `https://${host}`;
};
