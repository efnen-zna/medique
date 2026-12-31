import { getAuth } from "@/lib/auth";

// Only these two endpoints are reachable from a browser. Never forward
// arbitrary auth paths, redirect parameters or bearer tokens to the client.
export async function staffRequest(
  request: Request,
  action: "sign-in/email" | "sign-out",
) {
  const origin = process.env.BETTER_AUTH_URL;
  if (!origin || request.headers.get("origin") !== origin)
    return new Response(null, { status: 403 });
  let body = {};
  if (action === "sign-in/email") {
    const input = await request.json().catch(() => null);
    if (
      typeof input?.email !== "string" ||
      typeof input.password !== "string" ||
      input.email.length > 255 ||
      input.password.length > 128
    )
      return new Response(null, { status: 400 });
    body = {
      email: input.email.trim(),
      password: input.password,
      rememberMe: false,
    };
  }
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  headers.set("content-type", "application/json");
  const response = await getAuth().handler(
    new Request(origin + "/api/auth/" + action, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );
  const result = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of response.headers.getSetCookie())
    result.append("Set-Cookie", cookie);
  return new Response(null, { status: response.status, headers: result });
}
