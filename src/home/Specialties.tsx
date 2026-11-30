import { useTranslations } from 'next-intl'

type Specialty = { name: string; text: string; tags: string[] }

const Specialties = () => {
  const t = useTranslations('Home')
  const items = t.raw('Specialties') as Specialty[]

  return (
    <section className="home-section specialties" aria-labelledby="specialties-title">
      <div className="page-container">
        <header className="specialties__head">
          <h2 id="specialties-title" className="specialties__title">
            {t('SpecialtiesTitle')}
          </h2>
          <p className="specialties__meta">{t('SpecialtiesMeta', { count: items.length })}</p>
        </header>
        <ol className="specialties__list">
          {items.map((item, index) => (
            <li key={item.name} className="specialty">
              <span className="specialty__number">{String(index + 1).padStart(2, '0')}</span>
              <span className="specialty__name">{item.name}</span>
              <span className="specialty__text">{item.text}</span>
              <span className="specialty__tags">
                {item.tags.map((tag) => (
                  <span key={tag} className="specialty__tag">
                    {tag}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Specialties
