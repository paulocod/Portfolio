'use client'

import { useSyncExternalStore } from 'react'
import IsoScene from '../scene/IsoScene'
import { storyAt, storyStore } from './story'

const HeroScene = ({ label }: { label: string }) => {
  const progress = useSyncExternalStore(storyStore.subscribe, storyStore.get, () => 0)
  const { zoom, sun, rise, scroll } = storyAt(progress)
  return <IsoScene label={label} zoom={zoom} sun={sun} rise={rise} scroll={scroll} />
}

export default HeroScene
