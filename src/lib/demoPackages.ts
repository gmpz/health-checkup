import type { CheckupCase, CheckupPackage } from './checkupTypes';
import { pickPackageForAge } from './checkupApi';
import { EXAM_DEFINITIONS } from './screening';

const ranges = [
  { min_age: 0, max_age: 5, groups: [0], name: 'อายุ 0–5 ปี' },
  { min_age: 6, max_age: 12, groups: [1], name: 'อายุ 6–12 ปี' },
  { min_age: 13, max_age: 24, groups: [2], name: 'อายุ 13–24 ปี' },
  { min_age: 25, max_age: 34, groups: [3], name: 'อายุ 25–34 ปี' },
  { min_age: 35, max_age: 44, groups: [4], name: 'อายุ 35–44 ปี' },
  { min_age: 45, max_age: 59, groups: [5], name: 'อายุ 45–59 ปี' },
  { min_age: 60, max_age: 120, groups: [6], name: 'อายุ 60 ปีขึ้นไป' },
];

export const DEMO_PACKAGES: CheckupPackage[] = ranges.map((range, index) => ({
  id: `master-package-${index + 1}`,
  name: range.name,
  min_age: range.min_age,
  max_age: range.max_age,
  items: EXAM_DEFINITIONS.filter(exam => exam.groups.some(group => range.groups.includes(group))).map(exam => exam.label),
  abnormalities: [],
}));

export function packageNameForCase(item: Pick<CheckupCase, 'age' | 'package_name'>, packages: CheckupPackage[]) {
  return pickPackageForAge(packages, item.age)?.name || item.package_name || 'ไม่ระบุแพ็กเกจ';
}
