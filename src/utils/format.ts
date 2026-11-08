export const formatMoney = (value: number): string => `${value.toLocaleString('vi-VN')} đ`;

export const formatMoneyShort = (value: number): string => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}tr`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return `${value}`;
};
