import { ChevronDown, ChevronRight } from 'lucide-react'
import { REGION_MAP } from '@/entities/user-profile'
import { useAppState } from '@/features/app-flow'
import { Button } from '@/shared/ui'
import { StepHeader } from '@/widgets/step-header'
import styles from './Onboarding.module.css'

const SIDO_LIST = Object.keys(REGION_MAP)

export function RegionPage() {
  const { profile, updateProfile, navigate, goBack } = useAppState()
  const sigunguList = REGION_MAP[profile.sido] ?? REGION_MAP.서울

  const handleSidoChange = (sido: string) => {
    const nextDistricts = REGION_MAP[sido] ?? []
    updateProfile({
      sido,
      sigungu: nextDistricts[0] ?? '',
    })
  }


  return (
    <section className={styles.page}>
      <StepHeader title="기본 정보" onBack={goBack} totalSteps={4} currentStep={3} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          현재 어디에
          <br />
          살고 있나요?
        </h1>
        <p className={styles.subtitle}>전국 시·도와 시·군·구 중 거주지를 골라 주세요.</p>

        <div className={styles.regionControls}>
          <div className={styles.selectGrid}>
            <div className={styles.fieldGroup}>
              <label htmlFor="sido-select" className={styles.fieldLabel}>
                자치구/도
              </label>
              <div className={styles.selectBox}>
                <select
                  id="sido-select"
                  className={styles.selectControl}
                  value={profile.sido}
                  onChange={(e) => handleSidoChange(e.target.value)}
                >
                  {SIDO_LIST.map((sido) => (
                    <option key={sido} value={sido}>
                      {sido}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className={styles.selectChevron} />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="sigungu-select" className={styles.fieldLabel}>
                시/군/구
              </label>
              <div className={styles.selectBox}>
                <select
                  id="sigungu-select"
                  className={styles.selectControl}
                  value={profile.sigungu}
                  onChange={(e) => updateProfile({ sigungu: e.target.value })}
                >
                  {sigunguList.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className={styles.selectChevron} />
              </div>
            </div>
          </div>

          <div className={styles.selectedRegionRow}>
            <span>
              {profile.sido} {profile.sigungu}
            </span>
            <ChevronRight size={18} className={styles.optionChevron} />
          </div>

          <p className={styles.helperCaption}>주민등록상 거주지 기준이에요.</p>
        </div>
      </div>

      <div className={styles.footer}>
        <Button fullWidth onClick={() => navigate('education')}>
          다음
        </Button>
      </div>
    </section>
  )
}
