const DOTS = [
  { x: '17%', y: '38%', size: 16, color: '#4bb8e8', delay: '0s' },
  { x: '24%', y: '30%', size: 9, color: '#8a6fd6', delay: '0.8s' },
  { x: '10%', y: '76%', size: 20, color: '#4bb8e8', delay: '1.6s' },
  { x: '5%', y: '88%', size: 11, color: '#5d4a9e', delay: '2.4s' },
  { x: '8%', y: '60%', size: 7, color: '#8a6fd6', delay: '0.4s' },
  { x: '80%', y: '48%', size: 12, color: '#8a6fd6', delay: '1.2s' },
  { x: '88%', y: '44%', size: 8, color: '#4bb8e8', delay: '2s' },
  { x: '94%', y: '10%', size: 12, color: '#4bb8e8', delay: '0.6s' },
  { x: '84%', y: '22%', size: 14, color: '#6f5bb5', delay: '1.8s' },
  { x: '72%', y: '10%', size: 8, color: '#8a6fd6', delay: '2.6s' },
  { x: '90%', y: '86%', size: 14, color: '#4bb8e8', delay: '1s' },
  { x: '83%', y: '92%', size: 10, color: '#5d4a9e', delay: '0.2s' },
  { x: '62%', y: '62%', size: 10, color: '#4bb8e8', delay: '2.2s' },
  { x: '31%', y: '88%', size: 9, color: '#8a6fd6', delay: '1.4s' },
  { x: '40%', y: '74%', size: 7, color: '#4bb8e8', delay: '0.9s' },
];

export function Dots() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {DOTS.map((dot, index) => (
        <span
          key={index}
          className="absolute rounded-full animate-drift"
          style={{
            left: dot.x,
            top: dot.y,
            width: dot.size,
            height: dot.size,
            backgroundColor: dot.color,
            animationDelay: dot.delay,
          }}
        />
      ))}
    </div>
  );
}
