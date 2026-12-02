module.exports = async function proxyApi(request, response) {
  const { default: proxy } = await import("../pocketshop/client/api/proxy.mjs");
  return proxy(request, response);
};
