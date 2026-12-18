import type { CheckupPackage } from './checkupTypes';
export function fitsAge(pkg: CheckupPackage, age: string | number) {
  return String(age).trim() !== '' && Number.isFinite(Number(age)) && Number(age) >= pkg.min_age && Number(age) <= pkg.max_age;
}
export function pickPackageForAge(packages: CheckupPackage[], age: string | number) {
  return packages.find((pkg) => fitsAge(pkg, age));
}
