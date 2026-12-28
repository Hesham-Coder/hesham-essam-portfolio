import { memo } from "react";

// The drawing kit produces trusted SVG from local art and numeric scene values.
export const BoardArt = memo(function BoardArt({ markup, scope }: { markup: string; scope: string }) {
  const scoped = markup.replace(/\b(id=")([\w-]+)"|url\(#([\w-]+)\)/g, (match, id, name, url) =>
    id ? `id="${scope}-${name}"` : url ? `url(#${scope}-${url})` : match);
  return <g dangerouslySetInnerHTML={{ __html: scoped }} />;
});

export type PlacedArt = { x: number; y: number; art: string };

export function Prop({ object, scope, part }: {
  object: "paper" | "file" | "receiver" | "screen";
  scope: string;
  part: PlacedArt;
}) {
  return (
    <g {...{ [`data-530-${object}`]: "" }} data-x={part.x} data-y={part.y} transform={`translate(${part.x} ${part.y})`}>
      <BoardArt markup={part.art} scope={scope} />
    </g>
  );
}
