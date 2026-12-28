import type { YoutubeVideo } from 'lib/youtube'

type BackupVideo = Pick<YoutubeVideo, 'id' | 'title'>

/*
 * Shown on the homepage only while YouTube's feeds are down (they go out from
 * time to time), so the rows never disappear. The channel's newest uploads as
 * of December 2026; refresh them now and then.
 */
export const BACKUP_VIDEOS: BackupVideo[] = [
  {
    id: '3pNp224IzmY',
    title: 'CAN YOU ACTUALLY WORK REMOTE FROM A CRUISE? | Starlink Wi-Fi Test',
  },
  {
    id: '3LgTfYpEur4',
    title: 'Is The Celebrity Suite Worth It? 2-minute Cabin 1233 Tour',
  },
  {
    id: 'ylK35CxiGtU',
    title:
      'View from Celebrity Summit Cruise Ship | Balcony Cabin | Miami to Mexico | 2+ hours',
  },
  {
    id: '5kwkJIZYByE',
    title:
      'Timelapse view from The Trade Hotel in Milwaukee, Wisconsin | Room 623',
  },
  {
    id: 'aS5QcARGzlA',
    title:
      'The Seabird Resort Room Tour, Oceanside, CA - Grand Ocean Suite with Oceanfront | Room 501',
  },
  {
    id: 'cVN-mvyfjs8',
    title: 'The Elser Hotel Miami | City View 3 Bedroom Suite | Room 1718 Tour',
  },
]

export const BACKUP_SHORTS: BackupVideo[] = [
  {
    id: 'MJj9pwuVRfg',
    title: 'The Best Free Sleep Upgrade on Virgin Voyages Brilliant Lady.',
  },
  {
    id: 'BNkJkdvNgdc',
    title:
      'Pass interference, a fumble and the Browns score a touchdown to tie #nfl #ravens #cleveland',
  },
  {
    id: 'gj-fRMjMxYk',
    title: 'Virgin Voyages Brilliant Lady Room Tour | Seriously Suite 12261A',
  },
  {
    id: 'DQzx0zo3TKg',
    title: 'Honest Look at Richard’s Rooftop on Virgin Voyages Brilliant Lady.',
  },
  {
    id: 'dbTqdLlx1_c',
    title: 'Seriously Suite Balcony Hammock | Virgin Voyages Brilliant Lady.',
  },
  {
    id: '7NJcyxqGf4A',
    title:
      'Chicago vs Green Bay. Near disaster for the bears. #chicago #nfl #greenbaypackers #chicagobears',
  },
  {
    id: 'SX0RXWWGz8E',
    title: '#chicagobears vs #greenbaypackers Beautiful catch. #nfl',
  },
  {
    id: 'sCZW_Yzudv0',
    title:
      'The Virgin Voyages Rockstar Bracelet Test: Solo Edition #cruise #brillantlady #virginvoyages',
  },
]
