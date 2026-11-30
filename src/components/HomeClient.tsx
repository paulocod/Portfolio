'use client'

import { useTranslations } from 'next-intl'
import Projects from '@/components/Projects'
import AboutSection from '../components/sections/AboutSection'
import ContactSection from '../components/sections/ContactSection'
import HomeSection from '../components/sections/HomeSection'
import SkillsSection from '../components/sections/SkillsSection'
import contactButtons from '../data/contactButtons'

export default function HomeClient() {
  const t = useTranslations('InfoText')

  return (
    <div className="page-container">
      <HomeSection t={t} />
      <AboutSection t={t} />
      <SkillsSection t={t} />
      <Projects />
      <ContactSection t={t} contactButtons={contactButtons} />
    </div>
  )
}
