export const INQUIRY_DRAFT_KEY = "pam-inquiry-draft-v1";
export const emptyInquiry = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  projectLocation: "",
  budgetRange: "",
  timeline: "",
  message: "",
  consent: false,
};
export type InquiryForm = typeof emptyInquiry;
const limits = {
  name: 120,
  email: 254,
  phone: 30,
  projectType: 40,
  projectLocation: 200,
  budgetRange: 40,
  timeline: 200,
  message: 4000,
};
type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function readInquiryDraft(
  storage: DraftStorage,
  now = Date.now(),
): InquiryForm | null {
  try {
    const raw = storage.getItem(INQUIRY_DRAFT_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (
      !saved ||
      typeof saved.savedAt !== "number" ||
      saved.savedAt > now ||
      now - saved.savedAt > 24 * 60 * 60 * 1000 ||
      !saved.fields ||
      typeof saved.fields !== "object"
    ) {
      storage.removeItem(INQUIRY_DRAFT_KEY);
      return null;
    }
    const draft = { ...emptyInquiry };
    for (const [key, max] of Object.entries(limits)) {
      const value = saved.fields[key];
      if (
        value === undefined &&
        (key === "budgetRange" || key === "timeline")
      )
        continue;
      if (typeof value !== "string" || value.length > max) {
        storage.removeItem(INQUIRY_DRAFT_KEY);
        return null;
      }
      draft[key as keyof typeof limits] =
        key === "budgetRange" &&
        ["demo-under", "demo-middle", "demo-over"].includes(value)
          ? "unsure"
          : value;
    }
    // Consent must be given again when returning. Never restore hidden bot fields.
    return draft;
  } catch {
    return null;
  }
}

export function saveInquiryDraft(
  storage: DraftStorage,
  form: InquiryForm,
  now = Date.now(),
): boolean {
  try {
    const fields = Object.fromEntries(
      Object.keys(limits).map((key) => [key, form[key as keyof typeof limits]]),
    );
    if (Object.values(fields).some((value) => value.trim()))
      storage.setItem(
        INQUIRY_DRAFT_KEY,
        JSON.stringify({ savedAt: now, fields }),
      );
    else storage.removeItem(INQUIRY_DRAFT_KEY);
    return true;
  } catch {
    return false;
  }
}
