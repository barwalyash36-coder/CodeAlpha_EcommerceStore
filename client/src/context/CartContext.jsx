import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartContext } from './cartContextObject';
import { useAuth } from '../hooks/useAuth';
import * as cartService from '../services/cartService';
import * as productService from '../services/productService';

const STORAGE_KEY = 'cartly_guest_cart_v1';

function readGuestCart() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function clearGuestStorage() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function mapServerCart(serverCart) {
  const rawItems = Array.isArray(serverCart?.items) ? serverCart.items : [];
  return {
    items: rawItems.map((item) => ({
      productId: item.product,
      name: item.name,
      category: item.category,
      price: item.price,
      image: item.image || '/images/hero-campaign.jpg',
      stock: item.stock,
      quantity: item.quantity,
      available: item.available !== false,
      exceedsStock: Boolean(item.exceedsStock),
      lineTotal: item.lineTotal ?? Number((item.price * item.quantity).toFixed(2)),
    })),
    itemCount: serverCart?.itemCount ?? 0,
    subtotal: serverCart?.subtotal ?? 0,
    shippingPrice: serverCart?.shippingPrice ?? 0,
    totalAmount: serverCart?.total ?? serverCart?.subtotal ?? 0,
    warnings: Array.isArray(serverCart?.warnings) ? serverCart.warnings : [],
  };
}

export function CartProvider({ children }) {
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  const [items, setItems] = useState(() => (isAuthenticated ? [] : readGuestCart()));
  const [serverTotals, setServerTotals] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const syncedUserRef = useRef(null);
  const syncInFlightRef = useRef(false);
  const syncPromiseRef = useRef(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist guest cart in localStorage only when unauthenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      writeGuestCart(items);
    }
  }, [items, isAuthenticated, authLoading]);

  const applyServerCart = useCallback((serverCart) => {
    const mapped = mapServerCart(serverCart);
    setItems(mapped.items);
    setWarnings(mapped.warnings);
    setServerTotals({
      itemCount: mapped.itemCount,
      subtotal: mapped.subtotal,
      shippingPrice: mapped.shippingPrice,
      totalAmount: mapped.totalAmount,
    });
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }
    if (syncPromiseRef.current) {
      await syncPromiseRef.current;
    }
    setCartLoading(true);
    try {
      const res = await cartService.getCart();
      applyServerCart(res.cart);
    } catch (error) {
      showToast(error.userMessage || 'Unable to load shopping bag.', 'danger');
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, applyServerCart, showToast]);

  // Sync / merge guest cart once upon authentication; reset cleanly on logout
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !user?._id) {
      if (syncedUserRef.current !== null) {
        syncedUserRef.current = null;
        syncPromiseRef.current = null;
        setServerTotals(null);
        setWarnings([]);
        setItems(readGuestCart());
      }
      return;
    }

    if (syncedUserRef.current === user._id || syncInFlightRef.current) {
      return;
    }

    syncInFlightRef.current = true;
    const pendingGuestItems = readGuestCart();
    clearGuestStorage();

    syncPromiseRef.current = (async () => {
      setCartLoading(true);
      let mergeWarningCount = 0;

      try {
        if (pendingGuestItems.length > 0) {
          for (const guestItem of pendingGuestItems) {
            if (!guestItem?.productId || !guestItem?.quantity) continue;
            try {
              await cartService.addToCart(guestItem.productId, guestItem.quantity);
            } catch {
              mergeWarningCount += 1;
            }
          }
        }

        const res = await cartService.getCart();
        applyServerCart(res.cart);
        syncedUserRef.current = user._id;

        if (pendingGuestItems.length > 0) {
          showToast(
            mergeWarningCount > 0
              ? 'Your bag was synced with stock adjustments for some items.'
              : 'Guest bag items synced to your account.',
            mergeWarningCount > 0 ? 'warning' : 'success'
          );
        }
      } catch (error) {
        showToast(error.userMessage || 'Unable to sync cart with server.', 'danger');
      } finally {
        syncInFlightRef.current = false;
        syncPromiseRef.current = null;
        setCartLoading(false);
      }
    })();
  }, [authLoading, isAuthenticated, user, applyServerCart, showToast]);

  // Reconcile guest cart against live product catalog (used on /cart load)
  const reconcileCart = useCallback(async () => {
    if (isAuthenticated) {
      await refreshCart();
      return;
    }

    const current = readGuestCart();
    if (current.length === 0) {
      setWarnings([]);
      return;
    }

    const nextWarnings = [];
    const updated = [];

    for (const entry of current) {
      try {
        const res = await productService.getProductById(entry.productId);
        const p = res.product;
        if (!p || !p.isActive) {
          nextWarnings.push(`${entry.name} is no longer available.`);
          continue;
        }
        if (p.stock <= 0) {
          nextWarnings.push(`${p.name} is currently out of stock.`);
          updated.push({ ...entry, price: p.price, stock: 0, available: false });
          continue;
        }
        let nextQty = entry.quantity;
        if (entry.quantity > p.stock) {
          nextQty = p.stock;
          nextWarnings.push(`Adjusted ${p.name} quantity to available stock (${p.stock}).`);
        }
        if (p.price !== entry.price) {
          nextWarnings.push(`Updated price for ${p.name} to $${p.price.toFixed(2)}.`);
        }
        updated.push({
          ...entry,
          name: p.name,
          category: p.category,
          price: p.price,
          image: p.image,
          stock: p.stock,
          quantity: nextQty,
          available: true,
        });
      } catch {
        nextWarnings.push(`${entry.name} is no longer available in the catalog.`);
      }
    }

    setItems(updated);
    setWarnings(nextWarnings);
  }, [isAuthenticated, refreshCart]);

  const addToCart = useCallback(
    async (product, requestedQty = 1, { openDrawer = true } = {}) => {
      if (!product || product.stock <= 0) {
        showToast('This item is currently out of stock.', 'danger');
        return;
      }

      if (isAuthenticated) {
        try {
          const res = await cartService.addToCart(product._id, requestedQty);
          applyServerCart(res.cart);
          showToast(`Added ${product.name} to bag.`, 'success');
          if (openDrawer) setIsDrawerOpen(true);
        } catch (error) {
          showToast(error.userMessage || 'Could not add item to bag.', 'danger');
        }
        return;
      }

      setItems((prev) => {
        const existing = prev.find((item) => item.productId === product._id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + requestedQty);
          if (nextQty === existing.quantity) {
            showToast(`Maximum available stock (${product.stock}) reached.`, 'warning');
            return prev;
          }
          showToast(`Updated ${product.name} (${nextQty} in bag).`, 'success');
          return prev.map((item) =>
            item.productId === product._id
              ? {
                  ...item,
                  quantity: nextQty,
                  price: product.price,
                  stock: product.stock,
                  image: product.image,
                  available: true,
                }
              : item
          );
        }

        const clampedQty = Math.max(1, Math.min(product.stock, requestedQty));
        showToast(`Added ${product.name} to bag.`, 'success');
        return [
          ...prev,
          {
            productId: product._id,
            name: product.name,
            category: product.category,
            price: product.price,
            image: product.image,
            stock: product.stock,
            quantity: clampedQty,
            available: true,
          },
        ];
      });

      if (openDrawer) {
        setIsDrawerOpen(true);
      }
    },
    [isAuthenticated, applyServerCart, showToast]
  );

  const updateQuantity = useCallback(
    async (productId, nextQuantity) => {
      if (isAuthenticated) {
        if (nextQuantity <= 0) {
          try {
            const res = await cartService.removeCartItem(productId);
            applyServerCart(res.cart);
            showToast('Item removed from bag.', 'info');
          } catch (error) {
            showToast(error.userMessage || 'Could not remove item.', 'danger');
          }
          return;
        }

        try {
          const res = await cartService.updateCartItem(productId, nextQuantity);
          applyServerCart(res.cart);
        } catch (error) {
          showToast(error.userMessage || 'Could not update quantity.', 'warning');
        }
        return;
      }

      setItems((prev) => {
        const target = prev.find((item) => item.productId === productId);
        if (!target) return prev;
        if (nextQuantity <= 0) {
          showToast(`Removed ${target.name} from bag.`, 'info');
          return prev.filter((item) => item.productId !== productId);
        }
        const capped = Math.min(target.stock, nextQuantity);
        if (nextQuantity > target.stock) {
          showToast(`Only ${target.stock} units available in stock.`, 'warning');
        }
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: capped } : item
        );
      });
    },
    [isAuthenticated, applyServerCart, showToast]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (isAuthenticated) {
        try {
          const res = await cartService.removeCartItem(productId);
          applyServerCart(res.cart);
          showToast('Item removed from bag.', 'info');
        } catch (error) {
          showToast(error.userMessage || 'Could not remove item.', 'danger');
        }
        return;
      }

      setItems((prev) => {
        const target = prev.find((item) => item.productId === productId);
        if (target) {
          showToast(`Removed ${target.name} from bag.`, 'info');
        }
        return prev.filter((item) => item.productId !== productId);
      });
    },
    [isAuthenticated, applyServerCart, showToast]
  );

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const res = await cartService.clearCart();
        applyServerCart(res.cart);
        showToast('Shopping bag cleared.', 'info');
      } catch (error) {
        showToast(error.userMessage || 'Could not clear bag.', 'danger');
      }
      return;
    }

    setItems([]);
    setWarnings([]);
    showToast('Shopping bag cleared.', 'info');
  }, [isAuthenticated, applyServerCart, showToast]);

  const resetCartAfterOrder = useCallback(() => {
    setItems([]);
    setWarnings([]);
    setServerTotals({
      itemCount: 0,
      subtotal: 0,
      shippingPrice: 0,
      totalAmount: 0,
    });
    clearGuestStorage();
  }, []);

  const guestItemCount = useMemo(
    () =>
      items.reduce(
        (sum, item) => (item.available === false ? sum : sum + item.quantity),
        0
      ),
    [items]
  );

  const guestSubtotal = useMemo(
    () =>
      Number(
        items
          .reduce(
            (sum, item) =>
              item.available === false ? sum : sum + item.price * item.quantity,
            0
          )
          .toFixed(2)
      ),
    [items]
  );

  const itemCount =
    isAuthenticated && serverTotals ? serverTotals.itemCount : guestItemCount;
  const subtotal =
    isAuthenticated && serverTotals ? serverTotals.subtotal : guestSubtotal;
  const totalAmount =
    isAuthenticated && serverTotals ? serverTotals.totalAmount : guestSubtotal;

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      totalAmount,
      warnings,
      cartLoading,
      isDrawerOpen,
      setIsDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      reconcileCart,
      refreshCart,
      resetCartAfterOrder,
      toast,
      showToast,
      dismissToast: () => setToast(null),
    }),
    [
      items,
      itemCount,
      subtotal,
      totalAmount,
      warnings,
      cartLoading,
      isDrawerOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      reconcileCart,
      refreshCart,
      resetCartAfterOrder,
      toast,
      showToast,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
