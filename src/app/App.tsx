import { AppProvider, useAppState } from '@/app/providers'
import {
  AllBenefitsPreviewPage,
  CategoryPreviewPage,
  HousingPreviewPage,
} from '@/pages/benefit-preview'
import { ChecklistPage } from '@/pages/checklist'
import { ExtraConditionsPage } from '@/pages/extra-conditions'
import { FutureBenefitsPage } from '@/pages/future-benefits'
import { HomePage } from '@/pages/home'
import { AgePage, EducationPage, InterestPage, RegionPage } from '@/pages/onboarding'
import { PolicyDetailPage } from '@/pages/policy-detail'
import { AppShell } from '@/widgets/app-shell'

function ScreenRouter() {
  const { screen, jumpTo, resetAll, activeConditionCategory } = useAppState()

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomePage />
      case 'interest':
        return <InterestPage />
      case 'age':
        return <AgePage />
      case 'region':
        return <RegionPage />
      case 'education':
        return <EducationPage />
      case 'preview-housing':
        return <HousingPreviewPage />
      case 'preview-all':
        return <AllBenefitsPreviewPage />
      case 'preview-category':
        return <CategoryPreviewPage />
      case 'extra-conditions':
        return <ExtraConditionsPage />
      case 'policy-detail':
        return <PolicyDetailPage />
      case 'checklist':
        return <ChecklistPage />
      case 'future-benefits':
        return <FutureBenefitsPage />
    }
  }

  return (
    <AppShell
      screen={screen}
      category={activeConditionCategory}
      onSelectScreen={jumpTo}
      onReset={resetAll}
    >
      {renderScreen()}
    </AppShell>
  )
}

export function App() {
  return (
    <AppProvider>
      <ScreenRouter />
    </AppProvider>
  )
}
