import { useCallback, useEffect, useState } from 'react'
import { Linking, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { supabase } from '../lib/supabase'
import { Press } from './ui'
import { colors, radius } from '../theme'

type Stats = {
  users_total: number
  users_today: number
  users_7d: number
  active_7d: number
  groups_total: number
  groups_open: number
  payments_confirmed: number
}

const SITE = 'https://usetri.app/dashboard/admin'

/**
 * Admin-only numbers. Renders nothing for everyone else — the RPC itself refuses
 * non-admins, so hiding the card is cosmetic, not the security boundary.
 */
export function AdminCard({ refreshKey = 0 }: { refreshKey?: number }) {
  const [stats, setStats] = useState<Stats | null>(null)

  const load = useCallback(async () => {
    const { data: admin } = await supabase.rpc('is_admin')
    if (admin !== true) return setStats(null)
    const { data, error } = await supabase.rpc('admin_stats')
    if (!error && data) setStats(data as Stats)
  }, [])

  useEffect(() => {
    void load()
  }, [load, refreshKey])

  if (!stats) return null

  const tiles: [string, number][] = [
    ['Nových za 7 dní', stats.users_7d],
    ['Aktivních 7 dní', stats.active_7d],
    ['Nabídek', stats.groups_total],
    ['Potvrz. plateb', stats.payments_confirmed],
  ]

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Feather name="bar-chart-2" size={15} color={colors.brand} />
        <Text style={styles.kicker}>ADMIN</Text>
      </View>

      <Text style={styles.big}>{stats.users_total.toLocaleString('cs-CZ')}</Text>
      <Text style={styles.bigLabel}>
        uživatelů · +{stats.users_today} dnes
      </Text>

      <View style={styles.grid}>
        {tiles.map(([label, value]) => (
          <View key={label} style={styles.tile}>
            <Text style={styles.tileValue}>{value.toLocaleString('cs-CZ')}</Text>
            <Text style={styles.tileLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <Press onPress={() => Linking.openURL(SITE)} style={styles.link}>
        <Text style={styles.linkText}>Celý admin panel na webu</Text>
        <Feather name="arrow-up-right" size={14} color={colors.brand} />
      </Press>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 18,
    borderRadius: radius.xl,
    backgroundColor: colors.navyDeep,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kicker: { color: colors.brand, fontSize: 11, fontWeight: '700', letterSpacing: 1.6 },
  big: { color: colors.white, fontSize: 40, fontWeight: '800', letterSpacing: -1.5, marginTop: 8 },
  bigLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  tileValue: { color: colors.white, fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  tileLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 11.5, marginTop: 2 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  linkText: { color: colors.brand, fontSize: 13, fontWeight: '700' },
})
