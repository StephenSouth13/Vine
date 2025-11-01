"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, BarChart3, Users, Calendar, CheckCircle2, Zap, Shield } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export default function Home() {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-primary-foreground font-bold text-lg">
              V
            </div>
            <span className="text-xl font-semibold text-foreground">Vine CRM</span>
          </div>
          <div className="flex gap-3 items-center">
            <Link href="/auth/login">
              <Button variant="ghost" className="text-foreground hover:bg-secondary">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 md:py-32 text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight text-balance">
            Team Management
            <br />
            <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
              Made Simple
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Streamline workflows, boost productivity, and keep your team aligned with Vine CRM's intuitive platform.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
          <Link href="/auth/register" className="w-full sm:w-auto">
            <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Button
            size="lg"
            variant="outline"
            className="w-full sm:w-auto border-border hover:bg-secondary bg-transparent"
          >
            Watch Demo
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            icon: BarChart3,
            title: "Beautiful Dashboard",
            description: "Real-time insights and analytics with interactive charts",
          },
          {
            icon: Users,
            title: "Team Management",
            description: "Organize teams, assign roles, and manage permissions effortlessly",
          },
          {
            icon: Calendar,
            title: "Smart Scheduling",
            description: "Meeting rooms and leave requests with conflict detection",
          },
          {
            icon: CheckCircle2,
            title: "Task Tracking",
            description: "Kanban, lists, and priority-based task management",
          },
          {
            icon: Zap,
            title: "Lightning Fast",
            description: "Built on Next.js and Supabase for blazing performance",
          },
          {
            icon: Shield,
            title: "Secure & Private",
            description: "Enterprise-grade security with row-level data protection",
          },
        ].map((feature, i) => {
          const Icon = feature.icon
          return (
            <div
              key={i}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-8 hover:border-primary/50 hover:shadow-lg transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2 text-left">{feature.title}</h3>
                <p className="text-sm text-muted-foreground text-left">{feature.description}</p>
              </div>
            </div>
          )
        })}
      </section>

      {/* Stats Section */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-4 gap-8">
          {[
            { label: "Teams Using", value: "500+" },
            { label: "Daily Active Users", value: "5K+" },
            { label: "Tasks Completed", value: "1M+" },
            { label: "Uptime", value: "99.9%" },
          ].map((stat, i) => (
            <div key={i} className="text-center space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 mb-12">
        <div className="rounded-3xl bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 border border-primary/20 p-12 md:p-16 text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">Ready to get started?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join hundreds of teams already using Vine CRM to streamline their operations.
            </p>
          </div>
          <Link href="/auth/register">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Create Your Account Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background/50">
        <div className="max-w-6xl mx-auto px-6 py-12 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 Vine CRM. Building the future of team management.</p>
        </div>
      </footer>
    </div>
  )
}
