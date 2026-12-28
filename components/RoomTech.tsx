import {
  Car,
  CheckCircle2,
  Mail,
  MonitorPlay,
  Tv,
  UtensilsCrossed,
  Video,
  XCircle,
} from 'lucide-react'
import React from 'react'

import { VisitDateChip } from './review/FirstStay'
import SectionTitle from './SectionTitle'

// --- Themed Data Definitions ---

// Internet speed tiers now use semantic theme colors
const speedTiers = [
  { threshold: 40, text: 'Excellent', theme: 'success' },
  { threshold: 23, text: 'Fast', theme: 'success' },
  { threshold: 13, text: 'Average', theme: 'accent' },
  { threshold: 6, text: 'Slow', theme: 'destructive' },
  { threshold: 0, text: 'Poor', theme: 'destructive' },
  { threshold: -Infinity, text: 'N/A', theme: 'muted' },
]

const techConfig = [
  { key: 'USB', label: 'Key card for elevator' },
  { key: 'HDMI', label: 'In-room tablet' },
  { key: 'TV', label: 'Mobile key' },
  { key: 'Chromecast', label: 'Smart TV' },
  { key: 'Wired', label: 'Wired internet' },
  { key: 'Bluetooth', label: 'Hotel app or texting' },
]

const amenityConfig = [
  { key: 'Coffee', label: 'Coffee machine', showValue: true },
  { key: 'Toothpaste', label: 'Toothpaste' },
  { key: 'Fridge', label: 'Usable fridge' },
  { key: 'Slippers', label: 'Slippers or robes' },
  { key: 'Soap', label: 'Soap provided', showValue: true },
  { key: 'Other', label: 'Additional amenities' },
]

const wifiCapabilities = [
  {
    label: 'Check email and browse',
    minSpeed: 2,
    icon: <Mail className="h-4 w-4 mr-2 shrink-0" />,
  },
  {
    label: 'Video call (Zoom, FaceTime)',
    minSpeed: 5,
    icon: <Video className="h-4 w-4 mr-2 shrink-0" />,
  },
  {
    label: 'Stream Netflix in HD',
    minSpeed: 8,
    icon: <Tv className="h-4 w-4 mr-2 shrink-0" />,
  },
  {
    label: 'Stream in 4K',
    minSpeed: 25,
    icon: <MonitorPlay className="h-4 w-4 mr-2 shrink-0" />,
  },
]

// --- Reusable Sub-Components ---

// A consistent item for feature lists (e.g., "USB Ports: Yes")
const FeatureItem = ({ label, isAvailable, details }) => (
  <div className="flex items-start text-foreground">
    {isAvailable ? (
      <CheckCircle2 className="h-4 w-4 mr-2 mt-0.5 shrink-0 text-success" />
    ) : (
      <XCircle className="h-4 w-4 mr-2 mt-0.5 shrink-0 text-muted-foreground" />
    )}
    <div className="flex flex-col">
      <span>{label}</span>
      {details && (
        <span className="text-sm text-muted-foreground italic">
          ({details})
        </span>
      )}
    </div>
  </div>
)

// A reusable card for Tech and Amenities sections
const InfoCard = ({
  title,
  config,
  data,
  className = undefined,
}: {
  title: string
  config: any[]
  data: any
  className?: string
}) => {
  if (!data || Object.keys(data).length === 0) return null

  return (
    <div
      className={`@container flex h-full flex-col rounded-2xl bg-background p-5 md:p-6 ${className ?? ''}`}
    >
      <h3 className="mb-3 flex items-center text-lg font-bold tracking-tight text-foreground">
        {title}
      </h3>
      {/* Columns follow the card's own width, not the screen's */}
      <div className="grid grid-cols-1 gap-3 text-base @sm:grid-cols-2 @2xl:grid-cols-3">
        {config.map((item) => {
          const value = data[item.key]
          const isAvailable =
            value?.toLowerCase() === 'yes' ||
            (item.showValue &&
              value &&
              !['no', 'none'].includes(value.toLowerCase()))
          const details =
            item.showValue && isAvailable && value.toLowerCase() !== 'yes'
              ? value
              : undefined
          return (
            <FeatureItem
              key={item.key}
              label={item.label}
              isAvailable={isAvailable}
              details={details}
            />
          )
        })}
      </div>
    </div>
  )
}

const PARKING_LABELS: Record<string, string> = {
  valet: 'Valet',
  self_park: 'Self-park',
  street: 'Street',
  none: 'No parking',
}

const BREAKFAST_LABELS: Record<string, string> = {
  included: 'Included',
  paid: 'Available for a fee',
  none: 'Not on site',
}

// --- Main Exported Component ---

const RoomTech = ({
  speed = 0,
  techAvailable,
  roomAmenitiesAvailiable,
  parking,
  breakfast,
  visitMonth,
}: {
  speed?: number
  techAvailable?: any
  roomAmenitiesAvailiable?: any
  parking?: { parkingType?: string; dailyCost?: number }
  breakfast?: string
  /** On revisited reviews, the first visit's month, e.g. "Apr 2021" */
  visitMonth?: string
}) => {
  const speedTier =
    speedTiers.find((tier) => speed >= tier.threshold) ||
    speedTiers[speedTiers.length - 1]

  const themeClasses = {
    success: 'bg-pastel-green text-pastel-ink',
    accent: 'bg-pastel-butter text-pastel-ink',
    destructive: 'bg-pastel-peach text-pastel-ink',
    muted: 'bg-white text-muted-foreground',
  }
  const badgeClass = themeClasses[speedTier.theme]

  return (
    // @container: the card grid follows the width this section actually gets
    // (narrow next to the hotel review's side panel), not the screen width
    <section className="@container my-12">
      <SectionTitle
        header={'Technology & amenities'}
        flush
        badge={visitMonth && <VisitDateChip label={`${visitMonth} stay`} />}
      />
      <div>
        <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {/* --- Internet Speed Card --- */}
          <div className="flex h-full flex-col rounded-2xl bg-background p-5 md:p-6">
            <h3 className="mb-3 flex items-center text-lg font-bold tracking-tight text-foreground">
              Internet speed
              <span
                className={`ml-auto rounded-lg px-2.5 py-1 text-sm font-bold ${badgeClass}`}
              >
                {speedTier.text}
              </span>
            </h3>
            <div className="flex items-end text-foreground">
              <span className="text-display font-bold leading-none">
                {speed || '0'}
              </span>
              <span className="ml-2 pb-1 text-lg font-normal text-muted-foreground">
                Mbps
              </span>
            </div>
            {visitMonth && (
              <p className="mt-2 text-sm text-muted-foreground">
                Tested {visitMonth}
              </p>
            )}
            <p className="mb-2 mt-4 text-base text-muted-foreground">
              Fast enough to
            </p>
            <div className="flex flex-col gap-2 text-base">
              {wifiCapabilities.map(({ label, minSpeed, icon }) => {
                const capable = speed >= minSpeed
                return (
                  <div
                    key={label}
                    className={`flex items-center ${capable ? 'text-foreground' : 'text-muted-foreground'}`}
                  >
                    {capable ? (
                      <CheckCircle2 className="h-4 w-4 mr-2 shrink-0 text-success" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2 shrink-0 text-muted-foreground" />
                    )}
                    {label}
                  </div>
                )
              })}
            </div>
          </div>

          {/* --- Tech Available Card --- */}
          <InfoCard
            title="Tech available"
            config={techConfig}
            data={techAvailable}
          />

          {/* --- Room Amenities Card --- */}
          <InfoCard
            title="Room amenities"
            className="@2xl:col-span-2 @5xl:col-span-1"
            config={amenityConfig}
            data={roomAmenitiesAvailiable}
          />
        </div>

        {/* --- Parking & Breakfast row (only shown when data exists) --- */}
        {(parking?.parkingType || breakfast) && (
          <div className="mt-6 grid grid-cols-1 gap-6 @xl:grid-cols-2">
            {parking?.parkingType && (
              <div className="flex items-start gap-3 rounded-2xl bg-background p-5">
                <Car className="h-5 w-5 shrink-0 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-base text-muted-foreground">Parking</p>
                  <p className="font-bold text-foreground">
                    {PARKING_LABELS[parking.parkingType] ?? parking.parkingType}
                    {parking.dailyCost != null && parking.dailyCost > 0 && (
                      <span className="ml-1 text-muted-foreground font-normal">
                        (${parking.dailyCost}/day)
                      </span>
                    )}
                    {parking.dailyCost === 0 && (
                      <span className="ml-1 text-muted-foreground font-normal">
                        (Free)
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )}

            {breakfast && (
              <div className="flex items-start gap-3 rounded-2xl bg-background p-5">
                <UtensilsCrossed className="h-5 w-5 shrink-0 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-base text-muted-foreground">Breakfast</p>
                  <p className="font-bold text-foreground">
                    {BREAKFAST_LABELS[breakfast] ?? breakfast}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default RoomTech
