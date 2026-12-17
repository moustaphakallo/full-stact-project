module.exports = async function proxyApi(request, response) {
  const { default: proxy } = await import("../client/api/proxy.mjs");
  return proxy(request, response);
};
