import React from 'react';

// Two soft, opposing reflections travel along the actual perimeter.
// Layered dashes create diffuse ends without painting over panel content.
const segments = [
  { length: 30, opacity: .065 },
  { length: 25, opacity: .085 },
  { length: 20, opacity: .11 },
  { length: 15, opacity: .14 },
  { length: 10, opacity: .19 },
  { length: 5, opacity: .26 },
];

export default class BorderShine extends React.Component {
  svg = React.createRef();
  measure = () => {
    const svg = this.svg.current;
    if (!svg) return;
    const parent = svg.parentElement;
    const style = getComputedStyle(parent);
    const border = parseFloat(style.borderTopWidth) || 1;
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    const { width, height } = svg.getBoundingClientRect();
    const stroke = parseFloat(getComputedStyle(svg.firstElementChild).strokeWidth) || border;
    const inset = Math.max(border, stroke) / 2;
    if (width <= 2 * inset || height <= 2 * inset) return;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    for (const rect of svg.querySelectorAll('rect')) {
      rect.setAttribute('x', inset);
      rect.setAttribute('y', inset);
      rect.setAttribute('width', width - 2 * inset);
      rect.setAttribute('height', height - 2 * inset);
      rect.setAttribute('rx', Math.max(0, radius - inset));
      rect.setAttribute('ry', Math.max(0, radius - inset));
    }
  };
  componentDidMount() {
    this.measure();
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(this.measure);
      this.observer.observe(this.svg.current.parentElement);
    }
    window.addEventListener('resize', this.measure);
  }
  componentWillUnmount() {
    this.observer?.disconnect();
    window.removeEventListener('resize', this.measure);
  }
  render() {
    return <svg ref={this.svg} className="border-shine" aria-hidden="true" focusable="false">
      {segments.map(({ length, opacity }) => <rect key={length} pathLength="100" strokeDasharray={`${length} ${50 - length}`} style={{ '--shine-start': `${-(30-length)*.5}px`, strokeOpacity: opacity }} />)}
    </svg>;
  }
}
