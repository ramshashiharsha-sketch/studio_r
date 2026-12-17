export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Maps v from [a,b] to [0,1], clamped. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

export const whatsappLink = (number: string, text = "Hello Studio R, I'd like to discuss a project.") => {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};
