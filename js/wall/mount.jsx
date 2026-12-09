import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Wall from './Wall.jsx';

function App({ el, ...props }) {
  const [active, setActive] = useState(true);
  useEffect(() => {
    // only render frames while the section is on screen
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el); return () => io.disconnect();
  }, [el]);
  return <Wall {...props} active={active} />;
}
export function mountWall(el, props) { createRoot(el).render(<App el={el} {...props} />); }
