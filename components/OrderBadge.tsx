
import React from 'react';
import { OrderStatus } from '../types';

export const OrderBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const styles = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    approved: "bg-green-100 text-green-800 border-green-200",
    rejected: "bg-red-100 text-red-800 border-red-200"
  };

  const labels = {
    pending: "Beklemede",
    approved: "Onaylandı",
    rejected: "Reddedildi"
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};
