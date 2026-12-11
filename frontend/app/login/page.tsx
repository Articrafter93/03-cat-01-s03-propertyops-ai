import { LoginForm } from './LoginForm'
import { getLocale } from '@/lib/i18n/server'
import { I18nProvider } from '@/lib/i18n/client'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string | string[] }> }) {
  const locale = await getLocale()
  const { reason } = await searchParams
  const notice = reason === 'signin' || reason === 'expired' ? reason : null
  return (
    <I18nProvider locale={locale}>
      <LoginForm notice={notice} />
    </I18nProvider>
  )
}
