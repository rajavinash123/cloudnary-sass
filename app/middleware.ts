import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Public pages (no login required)
const isPublicRoute = createRouteMatcher([
  "/sign-in",
  "/sign-up",
  "/",
  "/home",
]);

// Public API routes
const isPublicApiRoute = createRouteMatcher([
  "/api/videos",
]);

export default clerkMiddleware(async (auth, req) => {
  // Get logged-in user
  const { userId } = await auth();

  const currentUrl = new URL(req.url);

  // Check current page
  const isAccessDashboard = currentUrl.pathname === "/home";

  // Check if request is for API
  const isApiRequest = currentUrl.pathname.startsWith("/api");

  // If user is logged in and tries to visit auth pages,
  // redirect them to dashboard.
  if (
    userId &&
    isPublicRoute(req) &&
    !isAccessDashboard
  ) {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  // If user is not logged in and tries to access
  // protected pages, redirect to sign-in.
  if (!userId) {
    if (!isPublicRoute(req) && !isPublicApiRoute(req)) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }
  }

  // If protected API is accessed without login,
  // redirect to sign-in.
  if (
    isApiRequest &&
    !userId &&
    !isPublicApiRoute(req)
  ) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip static files and Next.js internals
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",

    // Always run middleware for API routes
    "/(api|trpc)(.*)",

    // Clerk routes
    "/__clerk/(.*)",
  ],
};