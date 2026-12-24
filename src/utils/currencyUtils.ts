export type CurrencyCode = 'USD' | 'KGS' | 'EUR' | 'RUB';

export const SUPPORTED_CURRENCIES: { code: CurrencyCode; label: string; symbol: string }[] = [
  { code: 'USD', label: 'USD', symbol: '$' },
  { code: 'KGS', label: 'KGS', symbol: 'сом' },
  { code: 'EUR', label: 'EUR', symbol: '€' },
  { code: 'RUB', label: 'RUB', symbol: '₽' },
];

export function formatCurrencyAmount(amount: number, currency: string = 'USD'): string {
  const safeAmount = Math.round(Number(amount) || 0);
  const formattedNum = safeAmount.toLocaleString();
  switch ((currency || 'USD').toUpperCase()) {
    case 'USD':
      return `$${formattedNum}`;
    case 'EUR':
      return `€${formattedNum}`;
    case 'RUB':
      return `${formattedNum} ₽`;
    case 'KGS':
      return `${formattedNum} KGS`;
    default:
      return `${formattedNum} ${currency}`;
  }
}

export function getCurrencySymbol(currency: string = 'USD'): string {
  switch ((currency || 'USD').toUpperCase()) {
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'RUB':
      return '₽';
    case 'KGS':
      return 'KGS';
    default:
      return currency;
  }
}
