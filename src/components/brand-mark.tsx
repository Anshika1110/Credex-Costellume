export default function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="5 5 54 54" fill="none" aria-hidden="true" focusable="false">
      <path d="M57 7H34C19 7 7 19 7 34L20 26C22 21 27 18 34 18H48L57 7Z" fill="#1555e8" />
      <path d="M7 34L20 26C17 36 23 45 34 45H57L48 57H34C19 57 7 47 7 34Z" fill="#00bce8" />
    </svg>
  );
}
