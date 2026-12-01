import enAbout from './en/About.json'
import enCase from './en/Case.json'
import enContact from './en/Contact.json'
import enExperience from './en/Experience.json'
import enFooter from './en/Footer.json'
import enHome from './en/Home.json'
import enInfoText from './en/InfoText.json'
import enJournal from './en/Journal.json'
import enLayout from './en/Layout.json'
import enMotion from './en/Motion.json'
import enNotFound from './en/NotFound.json'
import enProjects from './en/Projects.json'
import enSeo from './en/Seo.json'
import enTheme from './en/Theme.json'
import enTitles from './en/Titles.json'
import ptAbout from './pt/About.json'
import ptCase from './pt/Case.json'
import ptContact from './pt/Contact.json'
import ptExperience from './pt/Experience.json'
import ptFooter from './pt/Footer.json'
import ptHome from './pt/Home.json'
import ptInfoText from './pt/InfoText.json'
import ptJournal from './pt/Journal.json'
import ptLayout from './pt/Layout.json'
import ptMotion from './pt/Motion.json'
import ptNotFound from './pt/NotFound.json'
import ptProjects from './pt/Projects.json'
import ptSeo from './pt/Seo.json'
import ptTheme from './pt/Theme.json'
import ptTitles from './pt/Titles.json'

export const en = {
  InfoText: enInfoText,
  NotFound: enNotFound,
  Theme: enTheme,
  Motion: enMotion,
  Layout: enLayout,
  Footer: enFooter,
  Home: enHome,
  Projects: enProjects,
  Case: enCase,
  Contact: enContact,
  About: enAbout,
  Experience: enExperience,
  Journal: enJournal,
  Titles: enTitles,
  Seo: enSeo,
}

export type Messages = typeof en

export const pt: Messages = {
  InfoText: ptInfoText,
  NotFound: ptNotFound,
  Theme: ptTheme,
  Motion: ptMotion,
  Layout: ptLayout,
  Footer: ptFooter,
  Home: ptHome,
  Projects: ptProjects,
  Case: ptCase,
  Contact: ptContact,
  About: ptAbout,
  Experience: ptExperience,
  Journal: ptJournal,
  Titles: ptTitles,
  Seo: ptSeo,
}

export const messages = { en, pt }
