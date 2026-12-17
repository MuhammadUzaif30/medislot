/** Renders `*words*` in italic Fraunces. */
export function Emphasis({ text }) {
  return text.split('*').map((part, index) =>
    index % 2 ? (
      <em key={index} className="font-display text-[1.06em] italic">
        {part}
      </em>
    ) : (
      part
    ),
  );
}
