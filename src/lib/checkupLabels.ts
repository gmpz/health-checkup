export const GENDER = {
  male: "ชาย",
  female: "หญิง",
  other: "อื่น ๆ",
} as const;

export const LAB_STATUS = {
  in_transit: { label: "อยู่ระหว่างส่ง", tone: "amber" },
  sent: { label: "ส่งแล้ว", tone: "blue" },
  received: { label: "ได้รับแล้ว", tone: "green" },
} as const;

export const RESULT = {
  normal: { label: "ปกติ", tone: "green" },
  abnormal: { label: "ผิดปกติ", tone: "red" },
} as const;

export const CLAIM = {
  pending: { label: "รอดำเนินการ", tone: "slate" },
  processing: { label: "กำลังดำเนินการ", tone: "amber" },
  claimable: { label: "เบิกได้", tone: "green" },
  not_claimable: { label: "เบิกไม่ได้", tone: "red" },
} as const;

export const CLAIM_ORDER = ["pending", "processing", "claimable", "not_claimable"] as const;
export const LAB_ORDER = ["in_transit", "sent", "received"] as const;