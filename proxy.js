export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Construct the ClickUp API URL by appending the path
    const clickupPath = url.pathname + url.search;
    const apiUrl = `https://api.clickup.com/${clickupPath}`;

    // 1. Handle CORS Preflight (The browser's "handshake")
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization", // Allow Authorization header
        },
      });
    }

    // 2. Proxy the request
    const modifiedRequest = new Request(apiUrl, {
      method: request.method,
      headers: request.headers, // Forwards the Authorization header from the user
      body: request.method !== "GET" && request.method !== "HEAD" ? request.body : null,
    });

    try {
      let response = await fetch(modifiedRequest);

      // 3. Add CORS headers to the response so the browser accepts it
      const newHeaders = new Headers(response.headers);
      newHeaders.set("Access-Control-Allow-Origin", "*");
      newHeaders.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch (err) {
      return new Response("Proxy Error", { status: 500 });
    }
  },
};
