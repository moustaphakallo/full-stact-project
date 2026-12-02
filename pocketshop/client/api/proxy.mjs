const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "content-length",
  "host",
  "keep-alive",
  "transfer-encoding",
]);

async function readRequestBody(request) {
  if (request.body !== undefined) {
    if (Buffer.isBuffer(request.body)) {
      return request.body;
    }

    return Buffer.from(
      typeof request.body === "string"
        ? request.body
        : JSON.stringify(request.body),
    );
  }

  const chunks = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

export default async function proxyApi(request, response) {
  const configuredApiUrl = process.env.POCKETSHOP_API_URL?.trim();

  if (!configuredApiUrl) {
    response.statusCode = 503;
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({ message: "POCKETSHOP_API_URL is not configured" }));
    return;
  }

  let apiOrigin;
  try {
    const configuredUrl = new URL(configuredApiUrl);
    if (configuredUrl.protocol !== "https:" && configuredUrl.protocol !== "http:") {
      throw new Error("POCKETSHOP_API_URL must use HTTP or HTTPS");
    }
    apiOrigin = configuredUrl.origin;
  } catch (error) {
    console.error("Invalid POCKETSHOP_API_URL:", error.message);
    response.statusCode = 500;
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({ message: "Invalid backend URL configuration" }));
    return;
  }

  try {
    const targetUrl = new URL(request.url, apiOrigin);
    if (targetUrl.origin !== apiOrigin || !targetUrl.pathname.startsWith("/api/")) {
      response.statusCode = 400;
      response.setHeader("Content-Type", "application/json");
      response.end(JSON.stringify({ message: "Invalid API proxy path" }));
      return;
    }

    const headers = new Headers();

    for (const [name, value] of Object.entries(request.headers)) {
      if (value && !HOP_BY_HOP_HEADERS.has(name.toLowerCase())) {
        headers.set(name, Array.isArray(value) ? value.join(", ") : value);
      }
    }

    const method = request.method || "GET";
    const options = { method, headers, redirect: "manual" };

    if (method !== "GET" && method !== "HEAD") {
      options.body = await readRequestBody(request);
    }

    const upstreamResponse = await fetch(targetUrl, options);
    response.statusCode = upstreamResponse.status;

    for (const [name, value] of upstreamResponse.headers) {
      const lowerName = name.toLowerCase();
      if (
        !HOP_BY_HOP_HEADERS.has(lowerName) &&
        lowerName !== "content-encoding"
      ) {
        response.setHeader(name, value);
      }
    }

    if (method === "HEAD") {
      response.end();
      return;
    }

    response.end(Buffer.from(await upstreamResponse.arrayBuffer()));
  } catch (error) {
    console.error("PocketShop API proxy failed:", error.message);
    response.statusCode = 502;
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({ message: "Backend API is unavailable" }));
  }
}
