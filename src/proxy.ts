import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Support /students/<slug>.md clean Markdown mirror URLs
  if (pathname.startsWith("/students/") && pathname.endsWith(".md")) {
    const slug = pathname.slice("/students/".length, -".md".length);
    if (slug && !slug.includes("/")) {
      return NextResponse.rewrite(
        new URL(`/api/public/students/${slug}/md`, request.url)
      );
    }
  }

  // Content negotiation: if an AI agent sends Accept: text/markdown on /students/<slug>
  if (pathname.startsWith("/students/")) {
    const rest = pathname.slice("/students/".length);
    const accept = request.headers.get("accept") || "";
    if (
      rest &&
      !rest.includes("/") &&
      !rest.endsWith(".json") &&
      accept.includes("text/markdown")
    ) {
      return NextResponse.rewrite(
        new URL(`/api/public/students/${rest}/md`, request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/students/:path*"],
};
