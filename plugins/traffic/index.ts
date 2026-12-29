import { BarChartIcon } from '@sanity/icons'
import { definePlugin } from 'sanity'

import { SignedInLayout } from './SignedInLayout'
import { TrafficTool, type TrafficToolOptions } from './TrafficTool'

/** Adds the "Traffic" tab to the Studio's top bar */
export const trafficTool = definePlugin<TrafficToolOptions>((options) => ({
  name: 'traffic',
  studio: { components: { layout: SignedInLayout } },
  tools: [
    {
      name: 'traffic',
      title: 'Traffic',
      icon: BarChartIcon,
      component: TrafficTool,
      options,
    },
  ],
}))
