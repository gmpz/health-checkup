import type { ExamRecord, LabResultOption } from './checkupTypes';

type LabResult = ExamRecord['lab_result'];

const codes: Record<LabResult, string> = { pending: '1', normal: '2', abnormal: '3' };
const legacyLabels: Record<LabResult, string> = {
  pending: 'ยังไม่สรุปผล', normal: 'ปกติ', abnormal: 'ผิดปกติ',
};

export function labResultCode(result: LabResult) { return codes[result]; }

export function labResultForCode(code: string): LabResult | null {
  return code === '1' ? 'pending' : code === '2' ? 'normal' : code === '3' ? 'abnormal' : null;
}

export function labResultLabel(options: LabResultOption[], result: LabResult) {
  return options.find(option => option.code === codes[result])?.name ?? legacyLabels[result];
}
