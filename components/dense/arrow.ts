/** Path of a straight line with an open arrowhead at its end, drawn with a stroke only */
export function arrowPath(x1: number, y1: number, x2: number, y2: number, head = 6) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const wing = (side: 1 | -1) => {
    const turned = angle + side * Math.PI * 0.8
    return `${(x2 + Math.cos(turned) * head).toFixed(2)} ${(y2 + Math.sin(turned) * head).toFixed(2)}`
  }
  return `M${x1} ${y1}L${x2} ${y2}M${wing(1)}L${x2} ${y2}L${wing(-1)}`
}
