"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import type { ShopifyCartDetails } from "@/lib/shopify";

type CartApiResponse = {
  cart?: ShopifyCartDetails;
  error?: string;
  code?: string;
};

type ShopifyCartContextValue = {
  cart: ShopifyCartDetails | null;
  itemCount: number;
  isOpen: boolean;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  refreshCart: () => Promise<void>;
  addItem: (
    variantId: string,
    quantity?: number,
  ) => Promise<ShopifyCartDetails>;
  updateLine: (
    lineId: string,
    quantity: number,
  ) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
};

type ShopifyCartProviderProps = {
  children: ReactNode;
};

const CART_STORAGE_KEY = "tdd-shopify-cart-id";
const ShopifyCartContext =
  createContext<ShopifyCartContextValue | null>(
    null,
  );

function formatMoney(value: {
  amount: string;
  currencyCode: string;
}) {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: value.currencyCode,
      maximumFractionDigits: 2,
    }).format(Number(value.amount));
  } catch {
    return `${value.amount} ${value.currencyCode}`;
  }
}

async function readApiResponse(
  response: Response,
): Promise<CartApiResponse> {
  return (await response
    .json()
    .catch(() => ({}))) as CartApiResponse;
}

export function ShopifyCartProvider({
  children,
}: ShopifyCartProviderProps) {
  const [cart, setCart] =
    useState<ShopifyCartDetails | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] =
    useState(true);
  const [isMutating, setIsMutating] =
    useState(false);
  const [error, setError] = useState<
    string | null
  >(null);

  const cartRef =
    useRef<ShopifyCartDetails | null>(null);
  const cartIdRef = useRef<string | null>(null);
  const mutationLock = useRef(false);

  const applyCart = useCallback(
    (nextCart: ShopifyCartDetails | null) => {
      cartRef.current = nextCart;
      setCart(nextCart);

      if (nextCart?.id) {
        cartIdRef.current = nextCart.id;
        try {
          window.localStorage.setItem(
            CART_STORAGE_KEY,
            nextCart.id,
          );
        } catch {
          // The current session still works when browser storage is unavailable.
        }
      } else {
        cartIdRef.current = null;
        try {
          window.localStorage.removeItem(
            CART_STORAGE_KEY,
          );
        } catch {
          // Ignore storage restrictions.
        }
      }
    },
    [],
  );

  const clearExpiredCart = useCallback(() => {
    applyCart(null);
  }, [applyCart]);

  const loadCart = useCallback(
    async (id: string) => {
      const response = await fetch(
        `/api/shopify/cart?cartId=${encodeURIComponent(id)}`,
        { method: "GET", cache: "no-store" },
      );
      const payload =
        await readApiResponse(response);

      if (
        response.status === 404 ||
        payload.code === "CART_NOT_FOUND"
      ) {
        return null;
      }
      if (!response.ok || !payload.cart) {
        throw new Error(
          payload.error ||
            "Your shopping bag could not be loaded.",
        );
      }
      return payload.cart;
    },
    [],
  );

  const refreshCart = useCallback(async () => {
    const id = cartIdRef.current;
    if (!id) {
      applyCart(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const nextCart = await loadCart(id);
      if (!nextCart) {
        clearExpiredCart();
      } else {
        applyCart(nextCart);
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to refresh your bag.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [applyCart, clearExpiredCart, loadCart]);

  // Restore the same Shopify cart after refresh or navigation.
  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      let savedId: string | null = null;
      try {
        savedId = window.localStorage.getItem(
          CART_STORAGE_KEY,
        );
      } catch {
        savedId = null;
      }

      if (!savedId) {
        if (!cancelled) {
          cartIdRef.current = null;
          setIsLoading(false);
        }
        return;
      }

      cartIdRef.current = savedId;
      try {
        const restoredCart =
          await loadCart(savedId);
        if (cancelled) return;
        if (restoredCart) {
          applyCart(restoredCart);
        } else {
          clearExpiredCart();
        }
      } catch (cause) {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to restore your bag.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void restore();
    return () => {
      cancelled = true;
    };
  }, [applyCart, clearExpiredCart, loadCart]);

  const addItem = useCallback(
    async (variantId: string, quantity = 1) => {
      if (mutationLock.current) {
        throw new Error(
          "Your bag is being updated. Please try again in a moment.",
        );
      }
      if (
        !variantId.startsWith(
          "gid://shopify/ProductVariant/",
        )
      ) {
        throw new Error(
          "A valid Shopify product variant is required.",
        );
      }
      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10
      ) {
        throw new Error(
          "Choose a quantity between 1 and 10.",
        );
      }

      mutationLock.current = true;
      setIsMutating(true);
      setError(null);

      try {
        const existingCartId = cartIdRef.current;
        let response = await fetch(
          "/api/shopify/cart",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              variantId,
              quantity,
              cartId: existingCartId,
            }),
          },
        );
        let payload =
          await readApiResponse(response);

        // If Shopify expired the previously saved cart, create a fresh cart once.
        if (
          !response.ok &&
          existingCartId &&
          payload.code === "CART_NOT_FOUND"
        ) {
          clearExpiredCart();
          response = await fetch(
            "/api/shopify/cart",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                variantId,
                quantity,
                cartId: null,
              }),
            },
          );
          payload =
            await readApiResponse(response);
        }

        if (
          !response.ok ||
          !payload.cart ||
          typeof payload.cart.id !== "string" ||
          !payload.cart.id.startsWith(
            "gid://shopify/Cart/",
          )
        ) {
          console.error(
            "Invalid Shopify cart response:",
            payload,
          );

          throw new Error(
            payload.error ||
              "Shopify did not return a valid cart ID.",
          );
        }

        applyCart(payload.cart);
        // setIsOpen(true);

        return payload.cart;
      } catch (cause) {
        const message =
          cause instanceof Error
            ? cause.message
            : "Something went wrong while updating your bag.";
        setError(message);
        throw new Error(message);
      } finally {
        mutationLock.current = false;
        setIsMutating(false);
      }
    },
    [applyCart, clearExpiredCart],
  );

  const updateLine = useCallback(
    async (lineId: string, quantity: number) => {
      const activeCartId = cartIdRef.current;
      if (!activeCartId)
        throw new Error(
          "Your cart is no longer available.",
        );
      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10
      ) {
        throw new Error(
          "Maximum quantity per item is 10.",
        );
      }
      if (mutationLock.current) return;

      mutationLock.current = true;
      setIsMutating(true);
      setError(null);
      try {
        const response = await fetch(
          "/api/shopify/cart",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              cartId: activeCartId,
              lineId,
              quantity,
            }),
          },
        );
        const payload =
          await readApiResponse(response);
        if (!response.ok || !payload.cart) {
          throw new Error(
            payload.error ||
              "Could not update this item.",
          );
        }
        applyCart(payload.cart);
      } catch (cause) {
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not update this item.";
        setError(message);
        throw new Error(message);
      } finally {
        mutationLock.current = false;
        setIsMutating(false);
      }
    },
    [applyCart],
  );

  const removeLine = useCallback(
    async (lineId: string) => {
      const activeCartId = cartIdRef.current;
      if (!activeCartId)
        throw new Error(
          "Your cart is no longer available.",
        );
      if (mutationLock.current) return;

      mutationLock.current = true;
      setIsMutating(true);
      setError(null);
      try {
        const response = await fetch(
          "/api/shopify/cart",
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              cartId: activeCartId,
              lineId,
            }),
          },
        );
        const payload =
          await readApiResponse(response);
        if (!response.ok || !payload.cart) {
          throw new Error(
            payload.error ||
              "Could not remove this item.",
          );
        }
        applyCart(payload.cart);
      } catch (cause) {
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not remove this item.";
        setError(message);
        throw new Error(message);
      } finally {
        mutationLock.current = false;
        setIsMutating(false);
      }
    },
    [applyCart],
  );

  const openCart = useCallback(() => {
    setIsOpen(true);
    setError(null);
    if (cartIdRef.current && !cartRef.current)
      void refreshCart();
  }, [refreshCart]);

  const closeCart = useCallback(
    () => setIsOpen(false),
    [],
  );

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow =
      document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape")
        setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow =
        previousOverflow;
      window.removeEventListener(
        "keydown",
        onKeyDown,
      );
    };
  }, [isOpen]);

  const value = useMemo<ShopifyCartContextValue>(
    () => ({
      cart,
      itemCount: cart?.totalQuantity ?? 0,
      isOpen,
      isLoading,
      isMutating,
      error,
      openCart,
      closeCart,
      refreshCart,
      addItem,
      updateLine,
      removeLine,
    }),
    [
      cart,
      isOpen,
      isLoading,
      isMutating,
      error,
      openCart,
      closeCart,
      refreshCart,
      addItem,
      updateLine,
      removeLine,
    ],
  );

  return (
    <ShopifyCartContext.Provider value={value}>
      {children}
      <ShopifySideCart />
    </ShopifyCartContext.Provider>
  );
}

export function useShopifyCart() {
  const context = useContext(ShopifyCartContext);
  if (!context) {
    throw new Error(
      "useShopifyCart must be used inside ShopifyCartProvider.",
    );
  }
  return context;
}

type ShopifyCartTriggerProps = {
  className?: string;
  showLabel?: boolean;
};

export function ShopifyCartTrigger({
  className = "",
  showLabel = false,
}: ShopifyCartTriggerProps) {
  const { openCart, itemCount } =
    useShopifyCart();

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Open shopping bag, ${itemCount} items`}
      className={`group inline-flex items-center gap-2 ${className}`}
    >
      <span className="relative inline-flex h-10 w-10 items-center justify-center border border-current/20 transition-colors group-hover:bg-black group-hover:text-white">
        <ShoppingBag
          size={17}
          strokeWidth={1.5}
        />
        <span className="absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-black px-1 text-[9px] font-bold text-white">
          {itemCount}
        </span>
      </span>
      {showLabel && (
        <span className="text-[9px] font-bold uppercase tracking-[0.16em]">
          Bag
        </span>
      )}
    </button>
  );
}

function ShopifySideCart() {
  const {
    cart,
    itemCount,
    isOpen,
    isLoading,
    isMutating,
    error,
    closeCart,
    updateLine,
    removeLine,
  } = useShopifyCart();
  const [lineActionError, setLineActionError] =
    useState<string | null>(null);

  useEffect(() => {
    setLineActionError(null);
  }, [cart?.totalQuantity]);

  if (!isOpen) return null;

  const currency =
    cart?.cost.subtotalAmount.currencyCode ??
    "GBP";
  const subtotal = cart?.cost.subtotalAmount;
  const checkoutUrl = cart?.checkoutUrl;
  const lines = cart?.lines ?? [];

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/65 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(
        event: ReactMouseEvent<HTMLDivElement>,
      ) => {
        if (event.target === event.currentTarget)
          closeCart();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="shopify-sidecart-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-[500px] flex-col border-l border-black bg-white text-black shadow-2xl animate-[sidecartIn_280ms_ease-out]"
      >
        <style jsx>{`
          @keyframes sidecartIn {
            from {
              transform: translateX(28px);
              opacity: 0.7;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}</style>

        {/* Drawer header */}
        <div className="relative overflow-hidden bg-black px-6 py-6 text-white sm:px-8">
          <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-8 h-28 w-28 rounded-full border border-white/10" />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.28em] text-white/50">
                THE DRIPPED DISTRICT / CHECKOUT
                EDIT
              </p>
              <h2
                id="shopify-sidecart-title"
                className="mt-2 text-[32px] font-black uppercase leading-none tracking-[-0.08em] sm:text-[38px]"
              >
                YOUR BAG{" "}
                <span className="align-middle text-[13px] font-semibold tracking-normal text-white/50">
                  ({itemCount})
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close shopping bag"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center border border-white/35 transition-colors hover:bg-white hover:text-black"
            >
              <X size={18} />
            </button>
          </div>
          <div className="relative mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-[8px] font-bold uppercase tracking-[0.18em] text-white/45">
            <span>Selected pieces</span>
            <span>
              {isLoading ? "Syncing bag" : ""}
            </span>
          </div>
        </div>

        {/* Cart lines */}
        <div className="relative flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
          {isLoading && !cart ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <LoaderCircle
                className="animate-spin"
                size={26}
                strokeWidth={1.5}
              />
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/45">
                Loading your bag
              </p>
            </div>
          ) : lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="flex h-20 w-20 items-center justify-center border border-black">
                <ShoppingBag
                  size={28}
                  strokeWidth={1.2}
                />
              </div>
              <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.25em] text-black/45">
                Nothing selected yet
              </p>
              <h3 className="mt-3 text-[30px] font-black uppercase leading-[0.9] tracking-[-0.07em]">
                YOUR BAG IS
                <br />
                WAITING.
              </h3>
              <p className="mt-4 max-w-[250px] text-[11px] leading-6 text-black/50">
                Explore the collection and add
                your next favourite piece.
              </p>
              <Link
                href="/collections/all"
                onClick={closeCart}
                className="mt-7 inline-flex h-12 items-center gap-7 bg-black px-6 text-[9px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-black hover:outline hover:outline-1 hover:outline-black"
              >
                Continue shopping{" "}
                <ArrowUpRight size={15} />
              </Link>
            </div>
          ) : (
            <div>
              <div className="mb-5 flex items-center justify-between border-b border-black pb-3">
                <p className="text-[8px] font-black uppercase tracking-[0.22em]">
                  Your selection
                </p>
                <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-black/40">
                  {lines.length}{" "}
                  {lines.length === 1
                    ? "line"
                    : "lines"}
                </p>
              </div>

              <div className="space-y-6">
                {lines.map((line) => {
                  const optionText =
                    line.merchandise.selectedOptions
                      .filter(
                        (option) =>
                          !(
                            option.name.toLowerCase() ===
                              "title" &&
                            option.value ===
                              "Default Title"
                          ),
                      )
                      .map(
                        (option) =>
                          `${option.name}: ${option.value}`,
                      )
                      .join(" / ");

                  return (
                    <article
                      key={line.id}
                      className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 border-b border-black/10 pb-6 sm:grid-cols-[124px_minmax(0,1fr)] sm:gap-5"
                    >
                      <Link
                        href={`/products/${line.merchandise.product.handle}`}
                        onClick={closeCart}
                        className="group relative block aspect-[4/5] overflow-hidden border border-black/10 bg-white"
                      >
                        {(line.merchandise
                          .image ??
                        line.merchandise.product
                          .featuredImage) ? (
                          <img
                            src={
                              (line.merchandise
                                .image ??
                                line.merchandise
                                  .product
                                  .featuredImage)!
                                .url
                            }
                            alt={
                              (
                                line.merchandise
                                  .image ??
                                line.merchandise
                                  .product
                                  .featuredImage
                              )?.altText ||
                              line.merchandise
                                .product.title
                            }
                            className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[8px] font-bold uppercase tracking-[0.12em] text-black/35">
                            No image
                          </div>
                        )}
                      </Link>

                      <div className="flex min-w-0 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[8px] font-black uppercase tracking-[0.18em] text-black/45">
                              {line.merchandise
                                .product.vendor ||
                                "THE DRIPPED DISTRICT"}
                            </p>
                            <Link
                              href={`/products/${line.merchandise.product.handle}`}
                              onClick={closeCart}
                              className="mt-2 line-clamp-2 block text-[12px] font-black uppercase leading-[1.35] tracking-[-0.025em] transition-opacity hover:opacity-55 sm:text-[13px]"
                            >
                              {
                                line.merchandise
                                  .product.title
                              }
                            </Link>
                            {optionText && (
                              <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-black/50">
                                {optionText}
                              </p>
                            )}
                            {line.merchandise
                              .sku && (
                              <p className="mt-1 text-[8px] uppercase tracking-[0.12em] text-black/35">
                                SKU /{" "}
                                {
                                  line.merchandise
                                    .sku
                                }
                              </p>
                            )}
                          </div>
                          <p className="shrink-0 text-[11px] font-black tabular-nums">
                            {formatMoney(
                              line.cost
                                .totalAmount,
                            )}
                          </p>
                        </div>

                        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                          <div className="inline-flex h-9 items-center border border-black/20">
                            <button
                              type="button"
                              disabled={
                                isMutating
                              }
                              onClick={() =>
                                void (
                                  line.quantity ===
                                  1
                                    ? removeLine(
                                        line.id,
                                      )
                                    : updateLine(
                                        line.id,
                                        line.quantity -
                                          1,
                                      )
                                ).catch((cause) =>
                                  setLineActionError(
                                    cause instanceof
                                      Error
                                      ? cause.message
                                      : "Unable to update this item.",
                                  ),
                                )
                              }
                              aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                              className="flex h-full w-9 items-center justify-center transition-colors hover:bg-black hover:text-white disabled:opacity-40"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="min-w-8 text-center text-[10px] font-black tabular-nums">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={
                                isMutating ||
                                line.quantity >=
                                  10
                              }
                              onClick={() =>
                                void updateLine(
                                  line.id,
                                  line.quantity +
                                    1,
                                ).catch((cause) =>
                                  setLineActionError(
                                    cause instanceof
                                      Error
                                      ? cause.message
                                      : "Unable to update this item.",
                                  ),
                                )
                              }
                              aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                              className="flex h-full w-9 items-center justify-center transition-colors hover:bg-black hover:text-white disabled:opacity-40"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() =>
                              void removeLine(
                                line.id,
                              ).catch((cause) =>
                                setLineActionError(
                                  cause instanceof
                                    Error
                                    ? cause.message
                                    : "Unable to remove this item.",
                                ),
                              )
                            }
                            className="inline-flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.14em] text-black/45 transition-colors hover:text-black disabled:opacity-40"
                          >
                            <Trash2 size={12} />{" "}
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {(lineActionError || error) && (
                <p
                  role="alert"
                  className="mt-4 border border-black/15 bg-black/[0.03] px-3 py-3 text-[10px] font-semibold text-black"
                >
                  {lineActionError || error}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Summary + checkout */}
        {lines.length > 0 && (
          <div className="  bg-white px-5 pb-6 pt-5 sm:px-7 sm:pb-7">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/55">
                Subtotal
              </span>
              <span className="text-[18px] font-black tracking-[-0.04em] tabular-nums">
                {subtotal
                  ? formatMoney(subtotal)
                  : formatMoney({
                      amount: "0",
                      currencyCode: currency,
                    })}
              </span>
            </div>
            <p className="mb-5 text-[9px] leading-5 text-black/45">
              Shipping, discounts and taxes are
              confirmed at Shopify checkout.
            </p>
            {checkoutUrl ? (
              <a
                href={checkoutUrl}
                className="group flex h-[56px] w-full items-center justify-between bg-black px-5 text-[9px] font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-black hover:outline hover:outline-1 hover:outline-black"
              >
                <span>Secure checkout</span>
                <span className="flex items-center gap-3">
                  Continue{" "}
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex h-[56px] w-full items-center justify-center bg-black/30 text-[9px] font-black uppercase tracking-[0.2em] text-white"
              >
                Checkout unavailable
              </button>
            )}
            <p className="mt-3 text-center text-[8px] font-bold uppercase tracking-[0.14em] text-black/35">
              Checkout powered by BIN-ZAHEER
            </p>
          </div>
        )}

        {isMutating && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/45 backdrop-blur-[1px]">
            <div className="flex items-center gap-3 border border-black bg-white px-5 py-4 text-[9px] font-black uppercase tracking-[0.17em] shadow-xl">
              <LoaderCircle
                size={16}
                className="animate-spin"
              />{" "}
              Updating bag
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
