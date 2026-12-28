// The kinds of work a visitor can name in «جرّبها باسمك».
export const businessKinds = ["clinic", "lab", "centre", "company"] as const;
export type BusinessKind = (typeof businessKinds)[number];
