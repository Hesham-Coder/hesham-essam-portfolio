import { withBase } from "@/lib/site";
import { partBox, rigLayers, rigSheet, rigTransform, type RigLayer, type RigPose } from "./rig";

export const rigImage = withBase("/images/idea-os/pixel-rig.webp");

// Mounted once for the whole film, so changing a hand or a head never waits for an image.
export function PixelSheet({ scope }: { scope: string }) {
  return <defs><image id={`${scope}-pixel`} href={rigImage} width={rigSheet.width} height={rigSheet.height} /></defs>;
}

function Layers({ layers, scope }: { layers: RigLayer[]; scope: string }) {
  return layers.map((layer) => {
    if (layer.kind === "part") {
      const { x, y, w, h } = partBox(layer.part);
      return <g key={layer.key} transform={layer.transform}>
        <svg width={w} height={h} style={{ width: w, height: h }} viewBox={`${x} ${y} ${w} ${h}`}><use href={`#${scope}-pixel`} /></svg>
      </g>;
    }
    if (layer.kind === "path") return <path key={layer.key} d={layer.d} fill={layer.fill ?? "none"} stroke={layer.stroke}
      strokeWidth={layer.width} strokeLinejoin="round" strokeLinecap="round" opacity={layer.opacity} />;
    const clip = layer.clip && `${scope}-${layer.clip}`;
    return <g key={layer.key} transform={layer.transform || undefined} clipPath={clip ? `url(#${clip})` : undefined}>
      {clip && <clipPath id={clip}><path d={layer.clipPath} /></clipPath>}
      <Layers layers={layer.children} scope={scope} />
    </g>;
  });
}

export function PixelRig({ pose, scope }: { pose: RigPose; scope: string }) {
  return <g data-530-actor={pose.head} data-x={pose.x} data-y={pose.y} transform={rigTransform(pose)}><Layers layers={rigLayers(pose)} scope={scope} /></g>;
}
