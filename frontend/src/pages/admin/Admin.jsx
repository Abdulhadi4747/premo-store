import { useState } from 'react';
import Dashboard from './Dashboard';
import Products from './Products';
import Orders from './Orders';
import Customers from './Customers';
import Messages from './Messages';

const TABS = { Dashboard, Products, Orders, Customers, Messages };

export default function Admin() {
  const [tab, setTab] = useState('Dashboard');
  const View = TABS[tab];

  return (
    <div className="page py-8">
      <h1 className="text-3xl font-bold">Admin panel</h1>
      <div role="tablist" className="mt-6 flex gap-1 overflow-x-auto border-b border-line">
        {Object.keys(TABS).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${tab === t ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="mt-6"><View /></div>
    </div>
  );
}
