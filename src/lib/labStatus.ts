import type { LabProgress, LabStatusOption } from './checkupTypes';

const codes: Record<LabProgress, string> = {
  pending: '1', sent: '2', waiting: '2', received: '3',
};

const legacyLabels: Record<LabProgress, string> = {
  pending: 'รอดำเนินการ', sent: 'ส่งสิ่งส่งตรวจแล้ว', waiting: 'รอผล', received: 'ได้รับผลแล้ว',
};

export function labStatusCode(progress: LabProgress) { return codes[progress]; }

export function labProgressForCode(code: string): LabProgress | null {
  return code === '1' ? 'pending' : code === '2' ? 'waiting' : code === '3' ? 'received' : null;
}

export function labStatusLabel(options: LabStatusOption[], progress: LabProgress) {
  return options.find(option => option.code === codes[progress])?.name ?? legacyLabels[progress];
}
