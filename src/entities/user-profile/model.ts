import type { PolicyCategory } from '@/entities/policy'

export type InterestKey =
  | 'housing'
  | 'job'
  | 'education'
  | 'finance'
  | 'startup'
  | 'all'

export type UserStatusValue = '학생' | '취업준비' | '재직' | '창업준비' | '기타'

export type EducationLevel = '고졸 이하' | '대학교 재학' | '대학교 졸업' | '기타'

export type LivingSituation = 'preparing' | 'renting' | 'with_family'

export interface HousingCondition {
  livingSituation: LivingSituation
  depositMan: number // 보증금 (만 원 단위)
  monthlyRentMan: number // 월세 (만 원 단위)
}

export interface JobCondition {
  seekingPeriod: 'under_6m' | '6m_to_1y' | 'over_1y'
  hasWorkExperience: boolean
  desiredSupport: 'allowance' | 'interview' | 'internship'
  simMonths: number // 시뮬레이션: 수당 수령 개월 수
}

export interface EducationCondition {
  enrollmentType: 'undergrad' | 'leave' | 'grad_or_jobseeker'
  targetGoal: 'certificate' | 'tuition' | 'bootcamp'
  expenseMan: number // 시뮬레이션: 지출 교육비 (만 원)
}

export interface FinanceCondition {
  incomeBracket: 'under_100' | '100_to_150' | 'over_150'
  hasSavingsGoal: boolean
  monthlyDepositMan: number // 시뮬레이션: 월 납입액 (만 원)
}

export interface StartupCondition {
  stage: 'idea' | 'pre_founder' | 'under_3y'
  needsWorkspace: boolean
  requestedFundMan: number // 시뮬레이션: 필요 사업화 자금 (만 원)
}

export interface CategoryConditions {
  housing: HousingCondition
  job: JobCondition
  education: EducationCondition
  finance: FinanceCondition
  startup: StartupCondition
}

export type ExtraTopic = 'housing' | 'job' | 'education' | 'finance' | 'welfare' | 'startup'

export interface ExtraTopicOption {
  key: ExtraTopic
  label: string
  apiCategory: PolicyCategory
}

export const EXTRA_TOPIC_OPTIONS: ExtraTopicOption[] = [
  { key: 'housing', label: '주거', apiCategory: '주거' },
  { key: 'job', label: '일자리', apiCategory: '일자리' },
  { key: 'education', label: '교육', apiCategory: '교육' },
  { key: 'finance', label: '금융', apiCategory: '금융' },
  { key: 'welfare', label: '복지문화', apiCategory: '복지문화' },
  { key: 'startup', label: '창업', apiCategory: '창업' },
]

export type HousingType = 'independent_plan' | 'monthly' | 'jeonse' | 'family'
export type GraduationStatus = 'enrolled' | 'expected' | 'graduated' | 'other'
export type WorkType = 'none' | 'parttime' | 'fulltime' | 'freelancer' | 'other'
export type StudyStatus = 'enrolled' | 'leave' | 'graduated' | 'other'
export type IncomeBracket = 'under_100' | '100_to_200' | 'over_200' | 'unknown'
export type WelfareNeed = 'applicable' | 'unknown'
export type StartupStatus = 'preparing' | 'running' | 'closed'
export type StartupPeriod = 'under_1y' | '1_to_3y' | 'over_3y'

export interface ExtraConditions {
  topics: ExtraTopic[]
  housingType: HousingType | null
  isHomeless: boolean
  housingCostTouched: boolean
  graduation: GraduationStatus | null
  workType: WorkType | null
  workTypeNote: string
  studyStatus: StudyStatus | null
  incomeBracket: IncomeBracket | null
  welfareNeed: WelfareNeed | null
  startupStatus: StartupStatus | null
  startupPeriod: StartupPeriod | null
}

export interface UserProfile {
  interest: InterestKey
  birthDate: string
  age: number
  sido: string
  sigungu: string
  status: UserStatusValue
  education: EducationLevel
  educationOtherNote: string
  conditions: CategoryConditions
  extras: ExtraConditions
}

export function topicsForInterest(interest: InterestKey): ExtraTopic[] {
  switch (interest) {
    case 'all':
      return EXTRA_TOPIC_OPTIONS.map((item) => item.key)
    case 'finance':
      return ['finance', 'welfare']
    default:
      return [interest]
  }
}

export function createDefaultExtras(interest: InterestKey): ExtraConditions {
  return {
    topics: topicsForInterest(interest),
    housingType: null,
    isHomeless: false,
    housingCostTouched: false,
    graduation: null,
    workType: null,
    workTypeNote: '',
    studyStatus: null,
    incomeBracket: null,
    welfareNeed: null,
    startupStatus: null,
    startupPeriod: null,
  }
}

export function getApiCategoriesForTopics(topics: ExtraTopic[]): PolicyCategory[] {
  return EXTRA_TOPIC_OPTIONS.filter((item) => topics.includes(item.key)).map(
    (item) => item.apiCategory,
  )
}

export interface InterestOption {
  key: InterestKey
  label: string
  apiCategories: PolicyCategory[]
  tintVar: 'housing' | 'job' | 'edu' | 'finance' | 'startup' | 'all'
}

export const INTEREST_OPTIONS: InterestOption[] = [
  { key: 'housing', label: '주거', apiCategories: ['주거'], tintVar: 'housing' },
  { key: 'job', label: '일자리', apiCategories: ['일자리', '창업'], tintVar: 'job' },
  { key: 'education', label: '교육·직업훈련', apiCategories: ['교육'], tintVar: 'edu' },
  { key: 'finance', label: '금융·복지·문화', apiCategories: ['금융', '복지문화'], tintVar: 'finance' },
  { key: 'startup', label: '참여·기반', apiCategories: ['참여기반'], tintVar: 'startup' },
  { key: 'all', label: '전체 보기', apiCategories: [], tintVar: 'all' },
]

export interface StatusOption {
  value: UserStatusValue
  label: string
  shortLabel: string
}

export const STATUS_OPTIONS: StatusOption[] = [
  { value: '학생', label: '대학생·휴학생', shortLabel: '대학생·휴학생' },
  { value: '취업준비', label: '취업 준비 중', shortLabel: '취업 준비 중' },
  { value: '재직', label: '일하고 있어요', shortLabel: '재직 중' },
  { value: '창업준비', label: '창업을 준비하고 있어요', shortLabel: '창업 준비' },
  { value: '기타', label: '기타 상황이에요', shortLabel: '기타' },
]

export interface EducationOption {
  value: EducationLevel
  label: string
}

export const EDUCATION_OPTIONS: EducationOption[] = [
  { value: '고졸 이하', label: '고졸 이하' },
  { value: '대학교 재학', label: '대학교 재학' },
  { value: '대학교 졸업', label: '대학교 졸업' },
  { value: '기타', label: '기타' },
]

export const REGION_MAP: Record<string, string[]> = {
  서울: ['강서구', '마포구', '강남구', '관악구', '서대문구', '성동구', '송파구', '영등포구'],
  경기: ['수원시', '성남시', '용인시', '고양시', '부천시', '화성시'],
  부산: ['해운대구', '부산진구', '남구', '수영구', '동래구'],
  인천: ['연수구', '남동구', '부평구', '서구'],
  대전: ['유성구', '서구', '중구'],
  대구: ['수성구', '중구', '달서구'],
  광주: ['북구', '서구', '광산구'],
}

export const SIGUNGU_CODE_MAP: Record<string, Record<string, string>> = {
  서울: {
    강서구: '11500',
    마포구: '11440',
    강남구: '11680',
    관악구: '11620',
    서대문구: '11410',
    성동구: '11200',
    송파구: '11710',
    영등포구: '11560',
  },
  경기: {
    수원시: '41110',
    성남시: '41130',
    용인시: '41460',
    고양시: '41280',
    부천시: '41190',
    화성시: '41590',
  },
  부산: {
    해운대구: '26350',
    부산진구: '26230',
    남구: '26290',
    수영구: '26500',
    동래구: '26260',
  },
  인천: {
    연수구: '28185',
    남동구: '28200',
    부평구: '28237',
    서구: '28260',
  },
  대전: {
    유성구: '30200',
    서구: '30170',
    중구: '30140',
  },
  대구: {
    수성구: '27260',
    중구: '27110',
    달서구: '27290',
  },
  광주: {
    북구: '29170',
    서구: '29140',
    광산구: '29200',
  },
}

export function getDistrictCode(sido: string, sigungu: string): string | undefined {
  return SIGUNGU_CODE_MAP[sido]?.[sigungu]
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  interest: 'housing',
  birthDate: '2002-03-15',
  age: 24,
  sido: '서울',
  sigungu: '강서구',
  status: '학생',
  education: '대학교 재학',
  educationOtherNote: '',
  conditions: {
    housing: {
      livingSituation: 'preparing',
      depositMan: 4000,
      monthlyRentMan: 76,
    },
    job: {
      seekingPeriod: 'under_6m',
      hasWorkExperience: false,
      desiredSupport: 'allowance',
      simMonths: 6,
    },
    education: {
      enrollmentType: 'undergrad',
      targetGoal: 'certificate',
      expenseMan: 30,
    },
    finance: {
      incomeBracket: 'under_100',
      hasSavingsGoal: true,
      monthlyDepositMan: 50,
    },
    startup: {
      stage: 'pre_founder',
      needsWorkspace: true,
      requestedFundMan: 800,
    },
  },
  extras: createDefaultExtras('housing'),
}

export function getInterestOption(key: InterestKey): InterestOption {
  return INTEREST_OPTIONS.find((item) => item.key === key) ?? INTEREST_OPTIONS[0]
}

export function getStatusLabel(status: UserStatusValue): string {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status
}
