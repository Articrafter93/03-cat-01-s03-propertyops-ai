'use client'

import { useActionState, useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { signIn } from '@/app/auth/actions'
import { Building2, Loader2, ChevronDown, ShieldCheck, Wrench, type LucideIcon } from 'lucide-react'
import { DEMO_ACCOUNTS } from '@/lib/demo-accounts'
import { useDict } from '@/lib/i18n/client'
import { LocaleToggle } from '@/components/LocaleToggle'

const ACCOUNT_ICONS: Record<string, LucideIcon> = {
  'admin@propertyops.demo': ShieldCheck,
  'technician@propertyops.demo': Wrench,
}

const ACCOUNT_LABEL_KEYS: Record<string, 'admin' | 'technician'> = {
  'admin@propertyops.demo': 'admin',
  'technician@propertyops.demo': 'technician',
}

export function LoginForm({ notice = null }: { notice?: 'signin' | 'expired' | null }) {
  const dict = useDict()
  const [state, action, pending] = useActionState(signIn, null)
  const [email, setEmail] = useState('admin@propertyops.demo')
  const [password, setPassword] = useState('Demo1234!')
  const [selectorOpen, setSelectorOpen] = useState(false)
  const selectorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (selectorRef.current && !selectorRef.current.contains(e.target as Node)) {
        setSelectorOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function selectAccount(account: typeof DEMO_ACCOUNTS[0]) {
    setEmail(account.email)
    setPassword(account.password)
    setSelectorOpen(false)
  }

  const selectedAccount = DEMO_ACCOUNTS.find((a) => a.email === email) ?? DEMO_ACCOUNTS[0]
  const SelectedIcon = ACCOUNT_ICONS[selectedAccount.email]

  function accountLabel(emailKey: string) {
    const k = ACCOUNT_LABEL_KEYS[emailKey]
    return k === 'technician' ? dict.login.account.technicianLabel : dict.login.account.adminLabel
  }
  function accountSub(emailKey: string) {
    const k = ACCOUNT_LABEL_KEYS[emailKey]
    return k === 'technician' ? dict.login.account.technicianSub : dict.login.account.adminSub
  }
  const errorText = state?.error === 'demoDisabled'
    ? dict.login.demoDisabled
    : state?.error === 'invalidCredentials'
      ? dict.login.invalidCredentials
      : state?.error ?? null

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        {/* Locale toggle */}
        <div className="flex justify-end mb-3">
          <LocaleToggle />
        </div>

        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl" style={{ background: '#1a7070' }}>
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-foreground">PropertyOps</span>
            <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded text-white" style={{ background: '#1a7070' }}>AI</span>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white border border-border rounded-xl p-6 shadow-sm">
          <h1 className="text-base font-semibold text-foreground mb-1">{dict.login.signIn}</h1>
          <p className="text-xs text-muted-foreground mb-5">{dict.login.subtitle}</p>

          {/* Demo account selector */}
          <div className="mb-4 p-3 rounded-lg border border-dashed border-[#1a7070]/40 bg-[#1a7070]/4">
            <p className="text-[10px] font-semibold text-[#1a7070] uppercase tracking-wide mb-2">
              {dict.login.demoPrompt}
            </p>
            <div className="relative" ref={selectorRef}>
              <button
                type="button"
                onClick={() => setSelectorOpen((o) => !o)}
                aria-expanded={selectorOpen}
                aria-controls="demo-account-list"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md border border-border bg-background hover:bg-muted/50 transition-colors text-left"
              >
                <div className="flex items-center justify-center w-6 h-6 rounded-md shrink-0" style={{ background: selectedAccount.color }}>
                  {SelectedIcon && <SelectedIcon className="w-3.5 h-3.5 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{accountLabel(selectedAccount.email)}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{accountSub(selectedAccount.email)}</p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${selectorOpen ? 'rotate-180' : ''}`} />
              </button>

              {selectorOpen && (
                <div id="demo-account-list" className="absolute top-full mt-1 left-0 right-0 bg-white border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                  {DEMO_ACCOUNTS.map((account) => {
                    const Icon = ACCOUNT_ICONS[account.email]
                    return (
                      <button
                        key={account.email}
                        type="button"
                        onClick={() => selectAccount(account)}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 hover:bg-muted/40 transition-colors text-left"
                      >
                        <div className="flex items-center justify-center w-7 h-7 rounded-md shrink-0" style={{ background: account.color }}>
                          {Icon && <Icon className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground">{accountLabel(account.email)}</p>
                          <p className="text-[10px] text-muted-foreground">{accountSub(account.email)}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {notice && !errorText && (
            <div role="status" className="mb-4 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200">
              <p className="text-xs font-medium text-amber-900">
                {notice === 'expired' ? dict.login.noticeExpired : dict.login.noticeSignIn}
              </p>
            </div>
          )}

          <form action={action} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="text-xs font-medium text-foreground block mb-1.5">{dict.login.email}</label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-[#1a7070]/30 focus:border-[#1a7070] transition-colors"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="text-xs font-medium text-foreground block mb-1.5">{dict.login.password}</label>
              <input
                id="login-password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-[#1a7070]/30 focus:border-[#1a7070] transition-colors"
              />
            </div>

            {errorText && (
              <div role="alert" className="px-3 py-2 rounded-lg bg-red-50 border border-red-200">
                <p className="text-xs font-bold text-red-700">{errorText}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg transition-opacity disabled:opacity-60"
              style={{ background: '#1a7070' }}
            >
              {pending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {pending ? dict.login.submitting : dict.login.submit}
            </button>
          </form>

          <p className="text-[10px] text-muted-foreground text-center mt-4">
            {dict.login.fictitiousNote}
            {' · '}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
              {dict.login.privacyLink}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
