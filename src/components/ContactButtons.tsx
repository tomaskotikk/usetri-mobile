import { Linking, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { Press } from './ui'
import { colors, radius } from '../theme'
import { facebookLabel, facebookUrl, hasSocials, instagramUrl, type Socials } from '../lib/social'

/** Same row as the web's ContactButtons: one chip per contact the person shares. */
export function ContactButtons({ socials, name }: { socials: Socials | null; name: string }) {
  if (!socials) return null
  if (!hasSocials(socials)) return <Text style={styles.empty}>{name} zatím nesdílí žádný kontakt.</Text>

  const chips: { icon: 'instagram' | 'facebook' | 'mail'; label: string; url: string }[] = []
  if (socials.instagram)
    chips.push({ icon: 'instagram', label: `@${socials.instagram}`, url: instagramUrl(socials.instagram) })
  if (socials.facebook)
    chips.push({ icon: 'facebook', label: facebookLabel(socials.facebook), url: facebookUrl(socials.facebook) })
  if (socials.contactEmail) chips.push({ icon: 'mail', label: 'E-mail', url: `mailto:${socials.contactEmail}` })

  return (
    <View style={styles.row}>
      {chips.map((c) => (
        <Press key={c.icon} onPress={() => Linking.openURL(c.url)} style={styles.chip}>
          <Feather name={c.icon} size={15} color={colors.navyDeep} />
          <Text style={styles.label} numberOfLines={1}>
            {c.label}
          </Text>
        </Press>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 40,
    paddingHorizontal: 13,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  label: { color: colors.navyDeep, fontSize: 14, fontWeight: '600', maxWidth: 180 },
  empty: { color: colors.muted, fontSize: 13 },
})
