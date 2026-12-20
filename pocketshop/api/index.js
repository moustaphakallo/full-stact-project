module.exports = async function vercelApi(request, response) {
  const { default: handler } = await import("../server/src/vercelHandler.js");
  return handler(request, response);
};
