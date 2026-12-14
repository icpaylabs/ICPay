import { useEffect, useState } from 'react'
import { Linking, Platform, Pressable, View } from 'react-native'
import { useRouter } from 'expo-router'
import { BellGlassIcon } from '@thesvg/ui-react-native'
import { useTranslations } from '@/components/i18n/locale-provider'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { Sheet } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { StatusAlert } from '@/components/shared/status-alert'
import { CountryFlag } from '@/components/i18n/country-flag'
import { AppIcon, type AppIconName } from '@/components/ui/app-icon'
import { useAuth } from '@/components/auth/auth-provider'
import { useLocale } from '@/components/i18n/locale-provider'
import { useTheme } from '@/components/theme/theme-provider'
import { useFiatCurrency } from '@/components/fiat/fiat-provider'
import { LOCALES } from '@/language/config'
import { CURRENCIES } from '@/lib/fiat/config'
import { getItem, setItem } from '@/services/storage/kv'

const LEGAL: { href: string; key: 'about' | 'faq' | 'roadmap' | 'transparency' | 'terms' | 'privacy'; icon: AppIconName }[] = [
  { href: '/about', key: 'about', icon: 'about' },
  { href: '/faq', key: 'faq', icon: 'faq' },
  { href: '/roadmap', key: 'roadmap', icon: 'roadmap' },
  { href: '/transparency', key: 'transparency', icon: 'transparency' },
  { href: '/terms', key: 'terms', icon: 'terms' },
  { href: '/privacy', key: 'privacy', icon: 'privacy' },
]

const NOTIFICATIONS_KEY = 'icpay:notifications'

export function SettingsDrawer({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { logout } = useAuth()
  const t = useTranslations('settings')
  const tt = useTranslations('theme')
  const tl = useTranslations('language')
  const tf = useTranslations('fiat')
  const tn = useTranslations('notifications')
  const { resolved, setTheme } = useTheme()
  const { locale, setLocale } = useLocale()
  const { currency, setCurrency } = useFiatCurrency()
  const router = useRouter()
  const [notificationsEnabled, setNotificationsEnabledState] = useState(
    () => getItem(NOTIFICATIONS_KEY) !== 'off',
  )
  const [notifDenied, setNotifDenied] = useState(false)

  const setNotificationsEnabled = (next: boolean) => {
    setNotificationsEnabledState(next)
    setItem(NOTIFICATIONS_KEY, next ? 'on' : 'off')
  }

  useEffect(() => {
    if (!open || Platform.OS === 'web') return
    void import('expo-notifications')
      .then((Notifications) => Notifications.getPermissionsAsync())
      .then((perm) => {
        if (perm.status === 'denied' && !perm.canAskAgain) {
          setNotifDenied(true)
        }
      })
      .catch(() => {})
  }, [open])

  const handleToggleNotifications = async (next: boolean) => {
    setNotifDenied(false)
    if (!next) {
      setNotificationsEnabled(false)
      return
    }
    if (Platform.OS === 'web') {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        const res = await Notification.requestPermission()
        if (res !== 'granted') {
          setNotifDenied(true)
          setNotificationsEnabled(false)
          return
        }
      }
      setNotificationsEnabled(true)
      return
    }
    const Notifications = await import('expo-notifications')
    const existing = await Notifications.getPermissionsAsync()
    if (existing.granted) {
      setNotificationsEnabled(true)
      return
    }
    if (!existing.canAskAgain) {
      setNotifDenied(true)
      setNotificationsEnabled(false)
      void Linking.openSettings()
      return
    }
    const requested = await Notifications.requestPermissionsAsync()
    if (requested.granted) {
      setNotificationsEnabled(true)
    } else {
      setNotifDenied(true)
      setNotificationsEnabled(false)
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('sections.preferences')}
      description={t('preferencesDescription')}
    >
      <View className="mb-2 flex-row items-center gap-2">
        <AppIcon name="language" size={16} />
        <Text className="text-sm font-medium">{tl('label')}</Text>
      </View>
      <View className="mb-5 flex-row flex-wrap gap-2">
        {LOCALES.map((item) => (
          <Button
            key={item.code}
            variant={locale === item.code ? 'default' : 'outline'}
            size="icon"
            accessibilityLabel={item.label}
            className="size-11 overflow-hidden rounded-full"
            onPress={() => setLocale(item.code)}
          >
            <CountryFlag country={item.country} size={28} />
          </Button>
        ))}
      </View>

      <Text className="mb-2 text-sm font-medium">{tf('label')}</Text>
      <View className="mb-5 flex-row flex-wrap gap-2">
        {CURRENCIES.map((item) => (
          <Button
            key={item.code}
            variant={currency === item.code ? 'default' : 'outline'}
            size="sm"
            onPress={() => setCurrency(item.code)}
          >
            {item.code}
          </Button>
        ))}
      </View>

      <View className="mb-3 flex-row items-center gap-3 rounded-2xl border border-border px-4 py-3.5">
        <View className="size-9 items-center justify-center rounded-full bg-muted">
          <AppIcon name="theme" size={18} />
        </View>
        <View className="flex-1">
          <Text className="text-sm">{tt('label')}</Text>
          <Text className="text-xs text-muted-foreground">{tt('description')}</Text>
        </View>
        <Switch value={resolved === 'dark'} onValueChange={(checked) => setTheme(checked ? 'dark' : 'light')} />
      </View>

      <View className="mb-5 gap-2">
        <View className="flex-row items-center gap-3 rounded-2xl border border-border px-4 py-3.5">
          <View className="size-9 items-center justify-center rounded-full bg-muted">
            <Icon icon={BellGlassIcon} size={18} />
          </View>
          <View className="flex-1">
            <Text className="text-sm">{tn('label')}</Text>
            <Text className="text-xs text-muted-foreground">{tn('description')}</Text>
          </View>
          <Switch value={notificationsEnabled} onValueChange={(checked) => void handleToggleNotifications(checked)} />
        </View>
        {notifDenied ? (
          <StatusAlert status="warning" message={tn('denied')} onDismiss={() => setNotifDenied(false)} />
        ) : null}
      </View>

      <Text className="mb-2 pt-1 text-sm font-semibold">{t('sections.legal')}</Text>
      <View className="overflow-hidden rounded-2xl border border-border">
        {LEGAL.map((item, idx) => (
          <Pressable
            key={item.href}
            onPress={() => {
              onOpenChange(false)
              router.push(item.href as never)
            }}
            className={`min-h-11 flex-row items-center gap-3 px-4 py-2.5 active:bg-muted/50 ${
              idx < LEGAL.length - 1 ? 'border-b border-border' : ''
            }`}
          >
            <AppIcon name={item.icon} size={16} />
            <Text className="flex-1 text-sm">{t(`items.${item.key}`)}</Text>
          </Pressable>
        ))}
      </View>

      <Button
        variant="destructive"
        className="mt-5 mb-4 w-full"
        onPress={async () => {
          onOpenChange(false)
          await logout()
          router.replace('/login')
        }}
      >
        {t('signOut')}
      </Button>
    </Sheet>
  )
}
