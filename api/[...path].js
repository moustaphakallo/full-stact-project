module.exports = async function vercelApi(request, response) {
  const { default: handler } = await import(
    "../pocketshop/server/src/vercelHandler.js"
  );
  return handler(request, response);
};
