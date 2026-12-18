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
export type AttributeAnswer = 'yes' | 'no' | 'unknown'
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
  /** 실제로 답한 특화 조건만 저장합니다(질문 키 -> 답변). 답하지 않은 키는 없습니다. */
  attributeAnswers: Record<string, AttributeAnswer>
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
    attributeAnswers: {},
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
  서울: [
    '종로구', '중구', '용산구', '성동구', '광진구', '동대문구', '중랑구', '성북구', '강북구', '도봉구', '노원구', '은평구', '서대문구',
    '마포구', '양천구', '강서구', '구로구', '금천구', '영등포구', '동작구', '관악구', '서초구', '강남구', '송파구', '강동구',
  ],
  부산: [
    '중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구', '사하구', '금정구', '강서구', '연제구', '수영구',
    '사상구', '기장군',
  ],
  대구: ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군', '군위군'],
  인천: ['제물포구', '영종구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서해구', '검단구', '강화군', '옹진군'],
  전남광주: [
    '목포시', '여수시', '순천시', '나주시', '광양시', '동구', '서구', '남구', '북구', '광산구', '담양군', '곡성군', '구례군', '고흥군',
    '보성군', '화순군', '장흥군', '강진군', '해남군', '영암군', '무안군', '함평군', '영광군', '장성군', '완도군', '진도군', '신안군',
  ],
  대전: ['동구', '중구', '서구', '유성구', '대덕구'],
  울산: ['중구', '남구', '동구', '북구', '울주군'],
  세종: ['세종특별자치시'],
  경기: [
    '수원시', '성남시', '의정부시', '안양시', '부천시', '광명시', '평택시', '동두천시', '안산시', '고양시', '과천시', '구리시', '남양주시',
    '오산시', '시흥시', '군포시', '의왕시', '하남시', '용인시', '파주시', '이천시', '안성시', '김포시', '화성시', '광주시', '양주시',
    '포천시', '여주시', '연천군', '가평군', '양평군',
  ],
  강원: [
    '춘천시', '원주시', '강릉시', '동해시', '태백시', '속초시', '삼척시', '홍천군', '횡성군', '영월군', '평창군', '정선군', '철원군',
    '화천군', '양구군', '인제군', '고성군', '양양군',
  ],
  충북: ['청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군'],
  충남: [
    '천안시', '공주시', '보령시', '아산시', '서산시', '논산시', '계룡시', '당진시', '금산군', '부여군', '서천군', '청양군', '홍성군',
    '예산군', '태안군',
  ],
  전북: [
    '전주시', '군산시', '익산시', '정읍시', '남원시', '김제시', '완주군', '진안군', '무주군', '장수군', '임실군', '순창군', '고창군',
    '부안군',
  ],
  경북: [
    '포항시', '경주시', '김천시', '안동시', '구미시', '영주시', '영천시', '상주시', '문경시', '경산시', '의성군', '청송군', '영양군',
    '영덕군', '청도군', '고령군', '성주군', '칠곡군', '예천군', '봉화군', '울진군', '울릉군',
  ],
  경남: [
    '창원시', '진주시', '통영시', '사천시', '김해시', '밀양시', '거제시', '양산시', '의령군', '함안군', '창녕군', '고성군', '남해군',
    '하동군', '산청군', '함양군', '거창군', '합천군',
  ],
  제주: ['제주시', '서귀포시'],
}

export const SIGUNGU_CODE_MAP: Record<string, Record<string, string>> = {
  서울: {
    '종로구': '11110',
    '중구': '11140',
    '용산구': '11170',
    '성동구': '11200',
    '광진구': '11215',
    '동대문구': '11230',
    '중랑구': '11260',
    '성북구': '11290',
    '강북구': '11305',
    '도봉구': '11320',
    '노원구': '11350',
    '은평구': '11380',
    '서대문구': '11410',
    '마포구': '11440',
    '양천구': '11470',
    '강서구': '11500',
    '구로구': '11530',
    '금천구': '11545',
    '영등포구': '11560',
    '동작구': '11590',
    '관악구': '11620',
    '서초구': '11650',
    '강남구': '11680',
    '송파구': '11710',
    '강동구': '11740',
  },
  부산: {
    '중구': '26110',
    '서구': '26140',
    '동구': '26170',
    '영도구': '26200',
    '부산진구': '26230',
    '동래구': '26260',
    '남구': '26290',
    '북구': '26320',
    '해운대구': '26350',
    '사하구': '26380',
    '금정구': '26410',
    '강서구': '26440',
    '연제구': '26470',
    '수영구': '26500',
    '사상구': '26530',
    '기장군': '26710',
  },
  대구: {
    '중구': '27110',
    '동구': '27140',
    '서구': '27170',
    '남구': '27200',
    '북구': '27230',
    '수성구': '27260',
    '달서구': '27290',
    '달성군': '27710',
    '군위군': '27720',
  },
  인천: {
    '제물포구': '28125',
    '영종구': '28155',
    '미추홀구': '28177',
    '연수구': '28185',
    '남동구': '28200',
    '부평구': '28237',
    '계양구': '28245',
    '서해구': '28275',
    '검단구': '28290',
    '강화군': '28710',
    '옹진군': '28720',
  },
  전남광주: {
    '목포시': '12110',
    '여수시': '12130',
    '순천시': '12150',
    '나주시': '12170',
    '광양시': '12190',
    '동구': '12210',
    '서구': '12240',
    '남구': '12270',
    '북구': '12300',
    '광산구': '12330',
    '담양군': '12710',
    '곡성군': '12720',
    '구례군': '12730',
    '고흥군': '12740',
    '보성군': '12750',
    '화순군': '12760',
    '장흥군': '12770',
    '강진군': '12780',
    '해남군': '12790',
    '영암군': '12800',
    '무안군': '12810',
    '함평군': '12820',
    '영광군': '12830',
    '장성군': '12840',
    '완도군': '12850',
    '진도군': '12860',
    '신안군': '12870',
  },
  대전: {
    '동구': '30110',
    '중구': '30140',
    '서구': '30170',
    '유성구': '30200',
    '대덕구': '30230',
  },
  울산: {
    '중구': '31110',
    '남구': '31140',
    '동구': '31170',
    '북구': '31200',
    '울주군': '31710',
  },
  세종: {
    '세종특별자치시': '36110',
  },
  경기: {
    '수원시': '41110',
    '성남시': '41130',
    '의정부시': '41150',
    '안양시': '41170',
    '부천시': '41190',
    '광명시': '41210',
    '평택시': '41220',
    '동두천시': '41250',
    '안산시': '41270',
    '고양시': '41280',
    '과천시': '41290',
    '구리시': '41310',
    '남양주시': '41360',
    '오산시': '41370',
    '시흥시': '41390',
    '군포시': '41410',
    '의왕시': '41430',
    '하남시': '41450',
    '용인시': '41460',
    '파주시': '41480',
    '이천시': '41500',
    '안성시': '41550',
    '김포시': '41570',
    '화성시': '41590',
    '광주시': '41610',
    '양주시': '41630',
    '포천시': '41650',
    '여주시': '41670',
    '연천군': '41800',
    '가평군': '41820',
    '양평군': '41830',
  },
  강원: {
    '춘천시': '51110',
    '원주시': '51130',
    '강릉시': '51150',
    '동해시': '51170',
    '태백시': '51190',
    '속초시': '51210',
    '삼척시': '51230',
    '홍천군': '51720',
    '횡성군': '51730',
    '영월군': '51750',
    '평창군': '51760',
    '정선군': '51770',
    '철원군': '51780',
    '화천군': '51790',
    '양구군': '51800',
    '인제군': '51810',
    '고성군': '51820',
    '양양군': '51830',
  },
  충북: {
    '청주시': '43110',
    '충주시': '43130',
    '제천시': '43150',
    '보은군': '43720',
    '옥천군': '43730',
    '영동군': '43740',
    '증평군': '43745',
    '진천군': '43750',
    '괴산군': '43760',
    '음성군': '43770',
    '단양군': '43800',
  },
  충남: {
    '천안시': '44130',
    '공주시': '44150',
    '보령시': '44180',
    '아산시': '44200',
    '서산시': '44210',
    '논산시': '44230',
    '계룡시': '44250',
    '당진시': '44270',
    '금산군': '44710',
    '부여군': '44760',
    '서천군': '44770',
    '청양군': '44790',
    '홍성군': '44800',
    '예산군': '44810',
    '태안군': '44825',
  },
  전북: {
    '전주시': '52110',
    '군산시': '52130',
    '익산시': '52140',
    '정읍시': '52180',
    '남원시': '52190',
    '김제시': '52210',
    '완주군': '52710',
    '진안군': '52720',
    '무주군': '52730',
    '장수군': '52740',
    '임실군': '52750',
    '순창군': '52770',
    '고창군': '52790',
    '부안군': '52800',
  },
  경북: {
    '포항시': '47110',
    '경주시': '47130',
    '김천시': '47150',
    '안동시': '47170',
    '구미시': '47190',
    '영주시': '47210',
    '영천시': '47230',
    '상주시': '47250',
    '문경시': '47280',
    '경산시': '47290',
    '의성군': '47730',
    '청송군': '47750',
    '영양군': '47760',
    '영덕군': '47770',
    '청도군': '47820',
    '고령군': '47830',
    '성주군': '47840',
    '칠곡군': '47850',
    '예천군': '47900',
    '봉화군': '47920',
    '울진군': '47930',
    '울릉군': '47940',
  },
  경남: {
    '창원시': '48120',
    '진주시': '48170',
    '통영시': '48220',
    '사천시': '48240',
    '김해시': '48250',
    '밀양시': '48270',
    '거제시': '48310',
    '양산시': '48330',
    '의령군': '48720',
    '함안군': '48730',
    '창녕군': '48740',
    '고성군': '48820',
    '남해군': '48840',
    '하동군': '48850',
    '산청군': '48860',
    '함양군': '48870',
    '거창군': '48880',
    '합천군': '48890',
  },
  제주: {
    '제주시': '50110',
    '서귀포시': '50130',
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
