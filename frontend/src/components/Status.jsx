const COLORS = {
  'Pending Payment': 'bg-amber-100 text-amber-800',
  Placed: 'bg-mist text-brand',
  Confirmed: 'bg-blue-50 text-blue-700',
  Shipped: 'bg-indigo-50 text-indigo-700',
  Delivered: 'bg-green-50 text-green-700',
  Cancelled: 'bg-gray-100 text-gray-600',
  Paid: 'bg-green-50 text-green-700',
  Pending: 'bg-amber-100 text-amber-800',
  Failed: 'bg-orange-50 text-alert',
};

export default function Status({ value }) {
  return <span className={`badge ${COLORS[value] || 'bg-gray-100'}`}>{value}</span>;
}
