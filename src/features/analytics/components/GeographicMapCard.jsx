import { Globe, MapPin, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSettingsStore } from '@/store/useSettingsStore'
import { formatCurrency } from '@/utils/formatters'

export function GeographicMapCard({ regions }) {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const language = useSettingsStore((s) => s.language)
  const [tileErrorCount, setTileErrorCount] = useState(0)

  const maxRevenue = Math.max(1, ...regions.map((r) => r.revenue))
  const tilesUnavailable = tileErrorCount >= 3

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-4.5 w-4.5 text-primary" />
            <span>{t('analytics.charts.geoDistribution')}</span>
          </CardTitle>
          <CardDescription>{t('analytics.charts.geoDistributionDesc')}</CardDescription>
        </div>
        <Badge variant="outline" className="w-fit text-[11px]">
          {t('analytics.charts.fictionalNotice')}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-5">
          {/* Interactive Leaflet Map with resilient offline/tile-error fallback */}
          <div className="lg:col-span-3 relative h-[320px] w-full overflow-hidden rounded-xl border border-border bg-secondary/40">
            {tilesUnavailable ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <WifiOff className="mb-3 h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-semibold text-foreground">
                  {t('analytics.charts.mapUnavailableTitle')}
                </p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  {t('analytics.charts.mapUnavailableDesc')}
                </p>
              </div>
            ) : (
              <MapContainer
                center={[30, 35]}
                zoom={2}
                minZoom={2}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  eventHandlers={{
                    tileerror: () => setTileErrorCount((c) => c + 1),
                  }}
                />
                {regions.map((region) => {
                  const radius = 6 + Math.round((region.revenue / maxRevenue) * 12)
                  return (
                    <CircleMarker
                      key={region.key}
                      center={[region.lat, region.lng]}
                      radius={radius}
                      pathOptions={{
                        color: '#2563eb',
                        fillColor: '#3b82f6',
                        fillOpacity: 0.65,
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold">
                            {region.city}, {region.country}
                          </p>
                          <p>{t('analytics.charts.cityCustomers', { customers: region.customers })}</p>
                          <p>{t('analytics.charts.cityOrders', { orders: region.orders })}</p>
                          <p className="font-semibold">
                            {formatCurrency(region.revenue, currency, language)}
                          </p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  )
                })}
              </MapContainer>
            )}
          </div>

          {/* Regional breakdown list (doubles as accessible textual summary & fallback) */}
          <div className="lg:col-span-2 space-y-2 max-h-[320px] overflow-y-auto pe-1">
            {regions.map((region) => (
              <div
                key={region.key}
                className="flex items-center justify-between rounded-lg border border-border bg-card p-2.5 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {region.city}, {region.country}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {t('analytics.charts.cityCustomers', { customers: region.customers })} ·{' '}
                      {t('analytics.charts.cityOrders', { orders: region.orders })}
                    </p>
                  </div>
                </div>
                <span className="ms-2 shrink-0 font-semibold text-foreground tabular-nums">
                  {formatCurrency(region.revenue, currency, language)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
