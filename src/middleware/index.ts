import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware(async (context, next) => {
  const url = new URL(context.request.url);
  
  if (url.pathname.startsWith("/api/admin") && url.pathname !== "/api/admin/login") {
    const authCookie = context.cookies.get("admin_auth");
    if (!authCookie || authCookie.value !== "authenticated") {
      return new Response(JSON.stringify({ error: "No autorizado" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
  }
  
  return next();
});
