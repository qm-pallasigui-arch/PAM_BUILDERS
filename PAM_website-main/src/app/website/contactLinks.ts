const whatsappDigits = (import.meta.env.VITE_WHATSAPP_PHONE ?? "").replace(
  /\D/g,
  "",
);

export const whatsappHref =
  whatsappDigits.length >= 8 && whatsappDigits.length <= 15
    ? `https://wa.me/${whatsappDigits}`
    : "";
