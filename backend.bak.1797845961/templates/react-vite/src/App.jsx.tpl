import { lazy, Suspense } from 'react';
import content from './content.json';

const SECTIONS = {
{{SECTIONS_IMPORTS}}
};

export default function App() {
  const { sections = [] } = content;
  return (
    <div className="app">
      <Suspense fallback={<div style={{ padding: 80, textAlign: 'center' }}>Loading...</div>}>
        {sections.map((s) => {
          const Component = SECTIONS[s.key];
          if (!Component) return null;
          return <Component key={s.key} data={s.data || {}} brand={content.brand || {}} />;
        })}
      </Suspense>
    </div>
  );
}
