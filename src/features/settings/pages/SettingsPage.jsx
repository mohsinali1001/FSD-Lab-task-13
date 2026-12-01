import { Moon, RotateCcw, Save, Sun } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SUPPORTED_LANGUAGES } from '@/i18n'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'

export default function SettingsPage() {
  const { t } = useTranslation()

  const language = useSettingsStore((s) => s.language)
  const setLanguage = useSettingsStore((s) => s.setLanguage)
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)
  const currency = useSettingsStore((s) => s.currency)
  const setCurrency = useSettingsStore((s) => s.setCurrency)
  const profile = useSettingsStore((s) => s.profile)
  const updateProfile = useSettingsStore((s) => s.updateProfile)

  const resetAllData = useDataStore((s) => s.resetAllData)

  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [role, setRole] = useState(profile.role)
  const [resetOpen, setResetOpen] = useState(false)

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang)
    toast.success(
      t('settings.toasts.languageChanged', {
        lang: SUPPORTED_LANGUAGES[nextLang]?.nativeName || nextLang,
      })
    )
  }

  const handleProfileSave = (e) => {
    e.preventDefault()
    updateProfile({
      name: name.trim() || profile.name,
      email: email.trim() || profile.email,
      role: role.trim() || profile.role,
    })
    toast.success(t('settings.toasts.profileSaved'))
  }

  const handleResetData = () => {
    resetAllData()
    setResetOpen(false)
    toast.success(t('settings.toasts.dataReset'))
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('settings.title')} description={t('settings.description')} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Appearance & Localization */}
        <Card>
          <CardHeader>
            <CardTitle>{t('settings.appearance')}</CardTitle>
            <CardDescription>{t('settings.appearanceDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1.5">
              <Label>{t('settings.languageLabel')}</Label>
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">{t('languages.en')}</SelectItem>
                  <SelectItem value="ur">{t('languages.ur')}</SelectItem>
                  <SelectItem value="ar">{t('languages.ar')}</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{t('settings.languageHint')}</p>
            </div>

            <div className="space-y-1.5">
              <Label>{t('settings.themeLabel')}</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={theme === 'light' ? 'default' : 'outline'}
                  onClick={() => setTheme('light')}
                  className="justify-start gap-2"
                >
                  <Sun className="h-4 w-4" />
                  <span>{t('header.lightMode')}</span>
                </Button>
                <Button
                  type="button"
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  onClick={() => setTheme('dark')}
                  className="justify-start gap-2"
                >
                  <Moon className="h-4 w-4" />
                  <span>{t('header.darkMode')}</span>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">{t('settings.themeHint')}</p>
            </div>

            <div className="space-y-1.5">
              <Label>{t('settings.currencyLabel')}</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">{t('currencies.USD')}</SelectItem>
                  <SelectItem value="PKR">{t('currencies.PKR')}</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{t('settings.currencyHint')}</p>
            </div>
          </CardContent>
        </Card>

        {/* Admin Profile */}
        <Card>
          <CardHeader>
            <CardTitle>{t('settings.profile')}</CardTitle>
            <CardDescription>{t('settings.profileDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-name">{t('settings.nameLabel')}</Label>
                <Input
                  id="admin-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-email">{t('settings.emailLabel')}</Label>
                <Input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-role">{t('settings.roleLabel')}</Label>
                <Input
                  id="admin-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>

              <Button type="submit">
                <Save className="h-4 w-4" />
                <span>{t('settings.saveProfile')}</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Sample Data Reset */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>{t('settings.resetData')}</CardTitle>
              <CardDescription>{t('settings.resetDataDesc')}</CardDescription>
            </div>
            <Button variant="destructive" onClick={() => setResetOpen(true)}>
              <RotateCcw className="h-4 w-4" />
              <span>{t('settings.resetDataBtn')}</span>
            </Button>
          </CardHeader>
        </Card>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title={t('settings.resetConfirmTitle')}
        description={t('settings.resetConfirmDesc')}
        confirmLabel={t('settings.resetDataBtn')}
        onConfirm={handleResetData}
      />
    </div>
  )
}
