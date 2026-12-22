export type CursorPoint = { x: number; y: number };

export function CursorArrow({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 36 44" aria-hidden="true">
    <path d="M4 3 32 24 20 25 27 38 19 41 12 27 4 35Z" fill="#fffbeb" stroke="#272033" strokeWidth="3" strokeLinejoin="round" />
  </svg>;
}

// Fly the illustrated arrow to wherever the visitor's real pointer is now.
export function returnCursor(from: CursorPoint, to: () => CursorPoint, done: () => void) {
  const ghost = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  ghost.setAttribute("viewBox", "0 0 36 44");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("data-cursor-return", "");
  ghost.style.cssText = "position:fixed;z-index:60;pointer-events:none;left:0;top:0;width:36px;height:44px;transform-origin:0 0;overflow:visible";
  ghost.innerHTML = '<path d="M4 3 32 24 20 25 27 38 19 41 12 27 4 35Z" fill="#fffbeb" stroke="#272033" stroke-width="3" stroke-linejoin="round"/>';
  document.body.append(ghost);
  const start = performance.now();
  let frame = requestAnimationFrame(function step(now) {
    const progress = Math.min(1, Math.max(0, (now - start) / 950));
    const eased = progress * progress * (3 - 2 * progress);
    const end = to();
    const x = from.x + (end.x - from.x) * eased;
    const y = from.y + (end.y - from.y) * eased - Math.sin(Math.PI * progress) * 90;
    ghost.style.transform = `translate(${x}px,${y}px) rotate(${(1 - eased) * 380}deg) scale(${1.5 - eased * .95})`;
    if (progress < 1) frame = requestAnimationFrame(step);
    else { ghost.remove(); done(); }
  });
  return () => { cancelAnimationFrame(frame); ghost.remove(); };
}
