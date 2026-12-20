import handler from "../../server/src/vercelHandler.js";

export default async function vercelApi(request, response) {
  return handler(request, response);
}
