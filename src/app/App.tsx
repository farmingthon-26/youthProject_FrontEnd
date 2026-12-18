import { AppProvider, useAppState } from '@/app/providers'
import {
  AllBenefitsPreviewPage,
  CategoryPreviewPage,
  HousingPreviewPage,
} from '@/pages/benefit-preview'
import { ConditionStep1Page, ConditionStep2Page } from '@/pages/category-conditions'
import { ChecklistPage } from '@/pages/checklist'
import { HomePage } from '@/pages/home'
import { CategoryResultPage, CategorySimulationPage } from '@/pages/category-simulation'
import { HousingResultPage, RentSimulationPage } from '@/pages/housing-simulation'
import { AgePage, InterestPage, RegionPage, StatusPage } from '@/pages/onboarding'
import { PolicyDetailPage } from '@/pages/policy-detail'
import { SavedPage } from '@/pages/saved'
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
      case 'preview-housing':
        return <HousingPreviewPage />
      case 'preview-all':
        return <AllBenefitsPreviewPage />
      case 'preview-category':
        return <CategoryPreviewPage />
      case 'condition-step-0':
        return <StatusPage />
      case 'condition-step-1':
        return <ConditionStep1Page />
      case 'condition-step-2':
        return <ConditionStep2Page />
      case 'housing-result':
        return <HousingResultPage />
      case 'rent-simulation':
        return <RentSimulationPage />
      case 'category-result':
        return <CategoryResultPage />
      case 'category-simulation':
        return <CategorySimulationPage />
      case 'policy-detail':
        return <PolicyDetailPage />
      case 'checklist':
        return <ChecklistPage />
      case 'saved':
        return <SavedPage />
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
