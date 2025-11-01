import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"

const PUBLIC_ROUTES = ["/", "/auth/login", "/auth/register"]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname)

  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Redirect to login if not authenticated and accessing protected routes
  if (!user && !isPublicRoute) {
    return NextResponse.redirect(new URL("/auth/login", request.url))
  }

  // If authenticated, check user role and redirect accordingly
  if (user && isPublicRoute && pathname !== "/") {
    const { data: userData } = await supabase.from("users").select("role").eq("email", user.email).single()

    if (userData?.role === "pending") {
      return NextResponse.redirect(new URL("/auth/waiting-approval", request.url))
    }

    if (pathname === "/auth/login" || pathname === "/auth/register") {
      const redirectMap: Record<string, string> = {
        admin: "/admin/users",
        leader: "/dashboard",
        staff: "/tasks",
      }
      const redirectUrl = redirectMap[userData?.role as string] || "/dashboard"
      return NextResponse.redirect(new URL(redirectUrl, request.url))
    }
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.svg).*)"],
}
