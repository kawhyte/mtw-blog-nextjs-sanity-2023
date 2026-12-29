import { BarChartIcon } from '@sanity/icons'
import { definePlugin } from 'sanity'

import { TrafficTool, type TrafficToolOptions } from './TrafficTool'

/** Adds the "Traffic" tab to the Studio's top bar */
export const trafficTool = definePlugin<TrafficToolOptions>((options) => ({
  name: 'traffic',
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
