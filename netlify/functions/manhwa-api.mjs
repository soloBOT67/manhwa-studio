
const BACKEND_URL = Netlify.env.get("MANHWA_BACKEND_URL");
const BACKEND_TOKEN = Netlify.env.get("MANHWA_BACKEND_TOKEN");

export default async (request, context) => {
  if (!BACKEND_URL || !BACKEND_TOKEN) {
    return Response.json(
      { error: "Backend environment variables are not configured." },
      { status: 503 }
    );
  }

  const path = new URL(request.url).pathname;
  let target;

  if (path === "/api/health" && request.method === "GET") {
    target = "/health";
  } else if (path === "/api/generate" && request.method === "POST") {
    target = "/generate";
  } else if (
    path.startsWith("/api/jobs/") &&
    request.method === "GET"
  ) {
    const jobId = context.params?.job_id;
    if (!jobId) {
      return Response.json({ error: "Missing job ID." }, { status: 400 });
    }
    target = `/jobs/${encodeURIComponent(jobId)}`;
  } else {
    return Response.json({ error: "Route not found." }, { status: 404 });
  }

  try {
    const options = {
      method: request.method,
      headers: {
        "X-Manhwa-Token": BACKEND_TOKEN,
        "Accept": "application/json"
      }
    };

    if (request.method === "POST") {
      options.headers["Content-Type"] = "application/json";
      options.body = await request.text();
    }

    const response = await fetch(
      `${BACKEND_URL.replace(/\/+$/, "")}${target}`,
      options
    );

    return new Response(await response.text(), {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") || "application/json"
      }
    });
  } catch (error) {
    return Response.json(
      { error: "Could not connect to the Manhwa Studio backend." },
      { status: 502 }
    );
  }
};

export const config = {
  path: [
    "/api/health",
    "/api/generate",
    "/api/jobs/:job_id"
  ]
};
