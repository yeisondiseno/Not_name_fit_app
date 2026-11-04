// Types (module-local)
export type TypographyScale = {
  index: { fontSize: number; lineHeight: number; fontFamily: string };
  display: { fontSize: number; lineHeight: number; fontFamily: string };
  h1: { fontSize: number; lineHeight: number; fontFamily: string };
  h2: { fontSize: number; lineHeight: number; fontFamily: string };
  h3: { fontSize: number; lineHeight: number; fontFamily: string };
  bodyLg: { fontSize: number; lineHeight: number; fontFamily: string };
  body: { fontSize: number; lineHeight: number; fontFamily: string };
  labelLg: { fontSize: number; lineHeight: number; fontFamily: string };
  label: { fontSize: number; lineHeight: number; fontFamily: string };
  meta: { fontSize: number; lineHeight: number; fontFamily: string };
  micro: { fontSize: number; lineHeight: number; fontFamily: string };
};

export type FontFamilies = {
  display: string;
  body: string;
  bodySemi: string;
  displaySemi: string;
};

export const buildTypography = (fonts: FontFamilies): TypographyScale => ({
  index: { fontSize: 64, lineHeight: 70, fontFamily: fonts.display },
  display: { fontSize: 34, lineHeight: 38, fontFamily: fonts.display },
  h1: { fontSize: 28, lineHeight: 35, fontFamily: fonts.displaySemi },
  h2: { fontSize: 22, lineHeight: 28, fontFamily: fonts.displaySemi },
  h3: { fontSize: 18, lineHeight: 23, fontFamily: fonts.displaySemi },
  bodyLg: { fontSize: 17, lineHeight: 26, fontFamily: fonts.body },
  body: { fontSize: 15, lineHeight: 23, fontFamily: fonts.body },
  labelLg: { fontSize: 15, lineHeight: 20, fontFamily: fonts.bodySemi },
  label: { fontSize: 13, lineHeight: 18, fontFamily: fonts.bodySemi },
  meta: { fontSize: 12, lineHeight: 17, fontFamily: fonts.body },
  micro: { fontSize: 11, lineHeight: 15, fontFamily: fonts.body },
});
