"use client"

import type { ReactNode } from "react"
import Link from "next/link"

interface AuthFormWrapperProps {
  title: string
  subtitle?: string
  children: ReactNode
  footerText?: string
  footerLink?: { text: string; href: string }
}

export function AuthFormWrapper({ title, subtitle, children, footerText, footerLink }: AuthFormWrapperProps) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-slate-200 dark:border-slate-700">
      {/* Logo */}
      <div className="flex items-center justify-center gap-2 mb-6">
        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">V</div>
        <span className="text-lg font-bold text-slate-900 dark:text-white">Vine CRM</span>
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-2">{title}</h1>
      {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400 text-center mb-6">{subtitle}</p>}

      {/* Form */}
      <div className="mb-6">{children}</div>

      {/* Footer */}
      {footerText && footerLink && (
        <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
          {footerText}{" "}
          <Link
            href={footerLink.href}
            className="font-semibold text-green-600 hover:text-green-700 dark:hover:text-green-400"
          >
            {footerLink.text}
          </Link>
        </p>
      )}
    </div>
  )
}
