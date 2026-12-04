export type PriceValue =
  | {
      amount: string;
      currencyCode: string;
    }
  | null
  | undefined;

/** One central rule for every storefront price. */
export function hasDisplayablePrice(
  price: PriceValue,
): price is NonNullable<PriceValue> {
  if (!price) return false;

  const amount = Number(price.amount);

  return Number.isFinite(amount) && amount > 0;
}

/** A zero-price product must never be treated as a sale. */
export function isDiscountedPrice(
  price: PriceValue,
  compareAtPrice: PriceValue,
): boolean {
  if (
    !hasDisplayablePrice(price) ||
    !compareAtPrice
  ) {
    return false;
  }

  const current = Number(price?.amount);
  const compareAt = Number(compareAtPrice.amount);

  return (
    Number.isFinite(compareAt) &&
    compareAt > current
  );
}

function formatMoney(
  value: NonNullable<PriceValue>,
) {
  const amount = Number(value.amount);

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: value.currencyCode,
    maximumFractionDigits: 2,
  }).format(amount);
}

type ProductPriceProps = {
  price: PriceValue;
  compareAtPrice?: PriceValue;
  showFrom?: boolean;
  className?: string;
  prefixClassName?: string;
  compareAtClassName?: string;
  priceClassName?: string;
  salePriceClassName?: string;
};

export default function ProductPrice({
  price,
  compareAtPrice,
  showFrom = false,
  className = "flex flex-wrap items-center gap-2",
  prefixClassName = "text-xs text-neutral-500",
  compareAtClassName = "text-sm text-neutral-400 line-through",
  priceClassName = "text-sm font-semibold text-neutral-900",
  salePriceClassName = "text-sm font-semibold text-red-700",
}: ProductPriceProps) {
  if (!hasDisplayablePrice(price)) return null;

  const onSale = isDiscountedPrice(
    price,
    compareAtPrice,
  );

  return (
    <div className={className}>
      {showFrom && (
        <span className={prefixClassName}>
          From
        </span>
      )}

      {onSale && compareAtPrice && (
        <span className={compareAtClassName}>
          {formatMoney(compareAtPrice)}
        </span>
      )}

      <span
        className={
          onSale
            ? salePriceClassName
            : priceClassName
        }
      >
        {formatMoney(price)}
      </span>
    </div>
  );
}
