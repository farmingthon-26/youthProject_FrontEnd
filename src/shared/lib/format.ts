export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function formatManWon(won: number): string {
  if (won <= 0) return '0원'
  const man = Math.floor(won / 10_000)
  const remainder = won % 10_000
  if (man === 0) {
    return `${won.toLocaleString('ko-KR')}원`
  }
  if (remainder === 0) {
    return `${man.toLocaleString('ko-KR')}만 원`
  }
  const decimal = (won / 10_000).toFixed(1).replace(/\.0$/, '')
  return `${Number(decimal).toLocaleString('ko-KR')}만 원`
}

export function formatManUnit(man: number): string {
  return `${man.toLocaleString('ko-KR')}만 원`
}

export function calculateInternationalAge(birthDate: string, referenceDate = new Date()): number {
  const parts = birthDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 24
  const [year, month, day] = parts
  let age = referenceDate.getFullYear() - year
  const monthDiff = referenceDate.getMonth() + 1 - month
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < day)) {
    age -= 1
  }
  return Math.max(0, Math.min(100, age))
}

export function birthDateFromAge(age: number, referenceDate = new Date()): string {
  const birthYear = referenceDate.getFullYear() - age
  return `${birthYear}-03-15`
}
