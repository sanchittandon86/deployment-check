import { useTranslation } from 'react-i18next'
import { PortfolioCard } from "@/components/PortfolioCard"

function App() {
  const { t } = useTranslation()
  return (
    <div className="max-w-3xl space-y-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('subtitle')}
          </p>
        </header>
        <PortfolioCard />
    </div>
  )
}

export default App
