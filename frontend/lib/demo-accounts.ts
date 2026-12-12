// Sandbox demo credentials — not real auth; safe in client bundle per demo-auth exception
export interface DemoAccount {
  email: string
  password: string
  label: string
  sublabel: string
  color: string
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: 'admin@propertyops.demo',
    password: 'Demo1234!',
    label: 'Administrator',
    sublabel: 'Full dashboard access',
    color: '#1a7070',
  },
  {
    email: 'technician@propertyops.demo',
    password: 'Demo1234!',
    label: 'Maintenance Technician',
    sublabel: 'Scoped to incidents',
    color: '#7c3aed',
  },
]

export function isValidDemoAccount(email: string, password: string): boolean {
  return DEMO_ACCOUNTS.some((a) => a.email === email && a.password === password)
}
