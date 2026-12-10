import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { type User } from 'firebase/auth';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  QrCode,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CAFE_CONTACT } from '../data/cafeData';
import {
  BEVERAGE_FILTER_TABS,
  DietaryType,
  FOOD_FILTER_TABS,
  ORDERABLE_MENU_ITEMS,
  OrderableMenuItem,
} from '../data/fullMenus';
import { calculateTokensFromBill } from '../data/rewardsData';
import {
  CloudCafePaymentConfig,
  fetchCafePaymentConfig,
  saveCafePaymentConfig,
} from '../lib/tribePassService';

interface OrderByCallPageProps {
  user: User | null;
  isAdmin: boolean;
  memberId: string | null;
  memberName: string | null;
  memberPhone: string | null;
  onBackHome: (sectionId?: string) => void;
  onOpenRewards: () => void;
}

interface CartEntry {
  variantKey: string;
  itemName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

type PaymentOption = 'upi-qr' | 'upi-doorstep' | 'cod';

const PAYMENT_OPTIONS: {
  id: PaymentOption;
  label: string;
  detail: string;
}[] = [
  {
    id: 'upi-qr',
    label: 'Payment QR (UPI)',
    detail: 'Pay exact billing amount via UPI QR code',
  },
  {
    id: 'upi-doorstep',
    label: 'UPI Scanner at Doorstep',
    detail: 'Scan delivery rider UPI QR upon arrival',
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    detail: 'Pay total billing amount in cash at delivery',
  },
];

function DietarySquare({ type }: { type?: DietaryType }) {
  if (!type || type === 'neutral') return null;
  const isVeg = type === 'veg';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-[2px] shrink-0 ${
        isVeg ? 'border-emerald-700' : 'border-red-700'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-xs ${
          isVeg ? 'bg-emerald-700' : 'bg-red-700'
        }`}
      />
    </span>
  );
}

export function OrderByCallPage({
  user,
  isAdmin,
  memberId,
  memberName,
  memberPhone,
  onBackHome,
  onOpenRewards,
}: OrderByCallPageProps) {
  // Step 1: Menu browsing & item (+) state
  const [menuKind, setMenuKind] = useState<'food' | 'beverages'>('food');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<Record<string, CartEntry>>({});

  // Step 2: Address state
  const [guestName, setGuestName] = useState(memberName || '');
  const [guestPhone, setGuestPhone] = useState(memberPhone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [includePassId, setIncludePassId] = useState(true);

  // Step 3: Payment QR / Billing Amount state
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('upi-qr');
  const [paymentConfig, setPaymentConfig] = useState<CloudCafePaymentConfig | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Admin UPI setup inside Step 3 (only visible to owner/staff admin)
  const [editingUpi, setEditingUpi] = useState(false);
  const [upiInput, setUpiInput] = useState('');
  const [payeeInput, setPayeeInput] = useState('The Tribe');
  const [upiSaving, setUpiSaving] = useState(false);
  const [upiStatus, setUpiStatus] = useState('');

  useEffect(() => {
    if (memberName && !guestName) setGuestName(memberName);
  }, [memberName, guestName]);

  useEffect(() => {
    if (memberPhone && !guestPhone) setGuestPhone(memberPhone);
  }, [memberPhone, guestPhone]);

  useEffect(() => {
    let mounted = true;
    void fetchCafePaymentConfig()
      .then((cfg) => {
        if (!mounted || !cfg) return;
        setPaymentConfig(cfg);
        setUpiInput(cfg.upiId);
        setPayeeInput(cfg.payeeName);
      })
      .catch(() => {
        // Fallback smoothly when config is absent
      });
    return () => {
      mounted = false;
    };
  }, []);

  const tabs = menuKind === 'food' ? FOOD_FILTER_TABS : BEVERAGE_FILTER_TABS;

  useEffect(() => {
    setSelectedCategory('All');
    setSearchQuery('');
  }, [menuKind]);

  const filteredMenuItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ORDERABLE_MENU_ITEMS.filter((item) => {
      if (item.menuKind !== menuKind) return false;
      if (selectedCategory !== 'All' && item.filterGroup !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.groupTitle.toLowerCase().includes(q) ||
        (item.note && item.note.toLowerCase().includes(q))
      );
    });
  }, [menuKind, selectedCategory, searchQuery]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );
  const subtotal = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cartItems]
  );
  const gstAmount = useMemo(() => Math.round(subtotal * 0.05 * 100) / 100, [subtotal]);
  const totalBillingAmount = useMemo(
    () => Math.round((subtotal + gstAmount) * 100) / 100,
    [subtotal, gstAmount]
  );
  const estimatedTokens = useMemo(() => calculateTokensFromBill(subtotal), [subtotal]);

  const getActiveVariant = (item: OrderableMenuItem) => {
    const chosenKey = selectedVariants[item.id];
    return item.variants.find((v) => v.key === chosenKey) || item.variants[0];
  };

  const handleAddItem = (item: OrderableMenuItem) => {
    const variant = getActiveVariant(item);
    setValidationError('');
    setCart((prev) => {
      const existing = prev[variant.key];
      return {
        ...prev,
        [variant.key]: {
          variantKey: variant.key,
          itemName: item.name,
          variantLabel: item.variants.length > 1 ? variant.label : '',
          unitPrice: variant.price,
          quantity: existing ? existing.quantity + 1 : 1,
        },
      };
    });
  };

  const handleAdjustQuantity = (variantKey: string, delta: number) => {
    setValidationError('');
    setCart((prev) => {
      const current = prev[variantKey];
      if (!current) return prev;
      const nextQty = current.quantity + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[variantKey];
        return copy;
      }
      return {
        ...prev,
        [variantKey]: { ...current, quantity: nextQty },
      };
    });
  };

  const upiPaymentUri = useMemo(() => {
    if (!paymentConfig?.upiId || totalBillingAmount <= 0) return '';
    return `upi://pay?pa=${encodeURIComponent(paymentConfig.upiId)}&pn=${encodeURIComponent(
      paymentConfig.payeeName || 'The Tribe'
    )}&am=${totalBillingAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(
      'The Tribe Cafe Order'
    )}`;
  }, [paymentConfig, totalBillingAmount]);

  useEffect(() => {
    let active = true;
    if (!upiPaymentUri) {
      setQrDataUrl(null);
      return;
    }
    void QRCode.toDataURL(upiPaymentUri, {
      width: 220,
      margin: 2,
      color: {
        dark: '#141413',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [upiPaymentUri]);

  const paymentOptionLabel =
    PAYMENT_OPTIONS.find((opt) => opt.id === paymentOption)?.label || 'Payment QR (UPI)';

  const formattedOrderSummary = useMemo(() => {
    const itemLines =
      cartItems.length > 0
        ? cartItems.map((entry) => {
            const label = entry.variantLabel ? ` (${entry.variantLabel})` : '';
            const lineTotal = (entry.unitPrice * entry.quantity).toFixed(2);
            return `- ${entry.quantity}x ${entry.itemName}${label} = INR ${lineTotal}`;
          })
        : ['- No menu items selected yet'];

    return [
      'New Delivery Order for The Tribe (Perbirhata, Bardhaman)',
      '',
      'Items:',
      ...itemLines,
      '',
      `Subtotal: INR ${subtotal.toFixed(2)}`,
      `5% GST: INR ${gstAmount.toFixed(2)}`,
      `Total Billing Amount: INR ${totalBillingAmount.toFixed(2)}`,
      `Payment Option: ${paymentOptionLabel}`,
      '',
      `Customer Name: ${guestName.trim() || '[Name]'}`,
      `Phone: ${guestPhone.trim() || '[Phone]'}`,
      `Delivery Address: ${deliveryAddress.trim() || '[Bardhaman Address & Landmark]'}`,
      orderNotes.trim() ? `Notes: ${orderNotes.trim()}` : '',
      memberId && includePassId ? `Tribe Pass ID: ${memberId}` : '',
    ]
      .filter((line) => line !== '')
      .join('\n');
  }, [
    cartItems,
    subtotal,
    gstAmount,
    totalBillingAmount,
    paymentOptionLabel,
    guestName,
    guestPhone,
    deliveryAddress,
    orderNotes,
    memberId,
    includePassId,
  ]);

  const validateBeforeDispatch = (): boolean => {
    if (cartItems.length === 0) {
      setValidationError('Add at least one item from Step 01 (Menu) using the + button.');
      return false;
    }
    if (guestName.trim().length < 2) {
      setValidationError('Enter your name in Step 02 (Address).');
      return false;
    }
    if (guestPhone.trim().length < 8) {
      setValidationError('Enter a valid phone number in Step 02 (Address).');
      return false;
    }
    if (deliveryAddress.trim().length < 6) {
      setValidationError('Enter your Bardhaman delivery address in Step 02 (Address).');
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleSendWhatsApp = () => {
    if (!validateBeforeDispatch()) return;
    const href = `https://wa.me/${CAFE_CONTACT.whatsappNumber}?text=${encodeURIComponent(
      formattedOrderSummary
    )}`;
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formattedOrderSummary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyUpi = async () => {
    if (!paymentConfig?.upiId) return;
    try {
      await navigator.clipboard.writeText(paymentConfig.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveAdminUpi = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !isAdmin) return;
    setUpiStatus('');
    setUpiSaving(true);
    try {
      const saved = await saveCafePaymentConfig({
        upiId: upiInput,
        payeeName: payeeInput,
        adminUid: user.uid,
      });
      setPaymentConfig(saved);
      setEditingUpi(false);
      setUpiStatus('Official Cafe UPI QR updated.');
    } catch (err) {
      setUpiStatus(err instanceof Error ? err.message : 'Could not save UPI settings.');
    } finally {
      setUpiSaving(false);
    }
  };

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      {/* Header + Horizontal 3-Step Flow Summary */}
      <div className="pb-6 border-b border-zinc-200 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
            <span>The Tribe Ordering System</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{CAFE_CONTACT.phoneDisplay}</span>
            <span aria-hidden="true">·</span>
            <span>5% GST as per Govt Regulations</span>
          </div>
          <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[#141413]">
            Menu, Address &amp; Payment QR
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
            Tap + next to dishes from the Menu, fill in your Bardhaman Address, and complete payment or dispatch your bill in Step 03.
          </p>
        </div>

        {/* Live Order Counter Strip matching sketch `= (+) -> [box]` */}
        <div className="bg-white border border-zinc-200 rounded-lg px-4 py-3 flex items-center gap-5 shrink-0">
          <div>
            <div className="text-xs text-zinc-500">Selected Items</div>
            <div className="font-mono text-base font-semibold text-[#141413] tabular-nums">
              {totalItemCount} {totalItemCount === 1 ? 'Item' : 'Items'}
            </div>
          </div>
          <div className="h-8 w-px bg-zinc-200" aria-hidden="true" />
          <div>
            <div className="text-xs text-zinc-500">Billing Total (incl. GST)</div>
            <div className="font-mono text-base font-semibold text-[#523018] tabular-nums">
              ₹{totalBillingAmount.toFixed(2)}
            </div>
          </div>
          {totalItemCount > 0 && (
            <>
              <div className="h-8 w-px bg-zinc-200" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setCart({})}
                className="text-xs font-medium text-zinc-600 hover:text-red-700 cursor-pointer whitespace-nowrap"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {/* 3-Column Blueprint Workflow: [Menu +] -> [Address] -> [Payment QR / Option of Billing Amount] */}
      <div className="pt-8 grid grid-cols-1 xl:grid-cols-[minmax(0,1.25fr)_24px_minmax(0,0.95fr)_24px_minmax(0,1.1fr)] gap-6 xl:gap-3 items-start">
        {/* STEP 1: MENU + */}
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col">
          <div className="p-5 border-b border-zinc-200 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-zinc-500 tabular-nums">Step 01</div>
                <h2 className="font-display text-2xl font-semibold text-[#141413]">
                  Menu.
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Choose menu type"
                className="inline-flex items-center gap-1 p-1 bg-[#EFEFEA] rounded-md"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={menuKind === 'food'}
                  onClick={() => setMenuKind('food')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    menuKind === 'food'
                      ? 'bg-[#523018] text-white'
                      : 'text-zinc-700 hover:text-[#141413]'
                  }`}
                >
                  Food &amp; Dining
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={menuKind === 'beverages'}
                  onClick={() => setMenuKind('beverages')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    menuKind === 'beverages'
                      ? 'bg-[#523018] text-white'
                      : 'text-zinc-700 hover:text-[#141413]'
                  }`}
                >
                  Beverages
                </button>
              </div>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search dishes or beverages"
                placeholder={
                  menuKind === 'food'
                    ? 'Search pasta, tandoor, pizza, momos...'
                    : 'Search coffee, boba, mojito, iced tea...'
                }
                className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear menu search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {tabs.map((tab) => {
                const active = selectedCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedCategory(tab)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#523018] border-[#523018] text-white'
                        : 'bg-[#F8F8F6] border-zinc-200 text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-h-[560px] overflow-y-auto divide-y divide-zinc-100 px-5">
            {filteredMenuItems.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-500">
                No menu items match &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredMenuItems.map((item) => {
                const activeVariant = getActiveVariant(item);
                const inCartQty = cart[activeVariant.key]?.quantity || 0;

                return (
                  <div
                    key={item.id}
                    className="py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <DietarySquare type={item.dietary} />
                        <span className="text-sm font-medium text-[#141413]">
                          {item.name}
                        </span>
                      </div>

                      <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>{item.groupTitle}</span>
                        {item.note && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.note}</span>
                          </>
                        )}
                      </div>

                      {item.variants.length > 1 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.variants.map((variant) => {
                            const selected = variant.key === activeVariant.key;
                            const countForVariant = cart[variant.key]?.quantity || 0;
                            return (
                              <button
                                key={variant.key}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({
                                    ...prev,
                                    [item.id]: variant.key,
                                  }))
                                }
                                className={`px-2 py-1 text-[11px] font-medium rounded-sm border cursor-pointer tabular-nums whitespace-nowrap ${
                                  selected
                                    ? 'bg-[#141413] border-[#141413] text-white'
                                    : 'bg-[#F8F8F6] border-zinc-300 text-zinc-700 hover:border-zinc-500'
                                }`}
                              >
                                {variant.label} ₹{variant.price}
                                {countForVariant > 0 ? ` (${countForVariant})` : ''}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Right side price & (+) button directly matching the blueprint */}
                    <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
                      <span className="text-sm font-semibold text-[#141413] tabular-nums">
                        ₹{activeVariant.price}
                      </span>

                      {inCartQty === 0 ? (
                        <button
                          type="button"
                          onClick={() => handleAddItem(item)}
                          aria-label={`Add ${item.name} (${activeVariant.label}) to order`}
                          className="w-9 h-9 inline-flex items-center justify-center bg-[#523018] hover:bg-[#3F2412] text-white rounded-md transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#523018] rounded-md overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => handleAdjustQuantity(activeVariant.key, -1)}
                            aria-label={`Remove one ${item.name}`}
                            className="w-8 h-9 inline-flex items-center justify-center text-[#523018] hover:bg-[#F3EFEA] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-2 text-xs font-mono font-semibold text-[#141413] tabular-nums">
                            {inCartQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustQuantity(activeVariant.key, 1)}
                            aria-label={`Add one more ${item.name}`}
                            className="w-8 h-9 inline-flex items-center justify-center bg-[#523018] text-white hover:bg-[#3F2412] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Connector Arrow 1 -> 2 */}
        <div
          className="hidden xl:flex items-center justify-center pt-56 text-zinc-400"
          aria-hidden="true"
        >
          <ArrowRight className="w-5 h-5" />
        </div>

        {/* STEP 2: ADDRESS */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-zinc-200 flex items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-zinc-500 tabular-nums">Step 02</div>
              <h2 className="font-display text-2xl font-semibold text-[#141413]">
                Address
              </h2>
            </div>
            <span className="text-xs text-zinc-500">Bardhaman Delivery</span>
          </div>

          {/* Items Added From Step 01 */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#141413]">
              Items Added ({totalItemCount})
            </div>
            {cartItems.length === 0 ? (
              <div className="bg-[#F8F8F6] border border-zinc-200 rounded-md p-3.5 text-xs text-zinc-600">
                Tap the + icon on any item in Menu to add it to your order.
              </div>
            ) : (
              <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-md max-h-48 overflow-y-auto px-3 bg-[#F8F8F6]">
                {cartItems.map((entry) => (
                  <li
                    key={entry.variantKey}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#141413] truncate">
                        {entry.itemName}
                        {entry.variantLabel ? ` (${entry.variantLabel})` : ''}
                      </div>
                      <div className="text-zinc-500 tabular-nums">
                        ₹{entry.unitPrice} x {entry.quantity} = ₹
                        {entry.unitPrice * entry.quantity}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAdjustQuantity(entry.variantKey, -1)}
                        aria-label={`Decrease quantity for ${entry.itemName}`}
                        className="w-6 h-6 inline-flex items-center justify-center border border-zinc-300 bg-white rounded-sm text-zinc-700 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdjustQuantity(entry.variantKey, 1)}
                        aria-label={`Increase quantity for ${entry.itemName}`}
                        className="w-6 h-6 inline-flex items-center justify-center border border-zinc-300 bg-white rounded-sm text-zinc-700 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdjustQuantity(entry.variantKey, -entry.quantity)
                        }
                        aria-label={`Remove ${entry.itemName}`}
                        className="w-6 h-6 inline-flex items-center justify-center text-zinc-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Customer Address Fields */}
          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="order-name"
                className="block text-xs font-semibold text-[#141413] mb-1"
              >
                Full Name
              </label>
              <input
                id="order-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-phone"
                className="block text-xs font-semibold text-[#141413] mb-1"
              >
                Phone / WhatsApp Number
              </label>
              <input
                id="order-phone"
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="order-address"
                className="block text-xs font-semibold text-[#141413] mb-1"
              >
                Delivery Address &amp; Landmark
              </label>
              <textarea
                id="order-address"
                rows={3}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House / Flat No., Street, Landmark near Perbirhata / Alisha, Bardhaman"
                className="w-full px-3 py-2.5 text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-notes"
                className="block text-xs font-semibold text-[#141413] mb-1"
              >
                Crust, Flavour or Cooking Note (Optional)
              </label>
              <input
                id="order-notes"
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="e.g. Thin Crust pizza, medium spice"
                className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
            </div>

            {memberId ? (
              <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={includePassId}
                  onChange={(e) => setIncludePassId(e.target.checked)}
                  className="w-4 h-4 accent-[#523018] rounded cursor-pointer"
                />
                <span>
                  Link Tribe Pass (<span className="font-mono font-semibold">{memberId}</span>)
                </span>
              </label>
            ) : (
              <div className="pt-1 text-xs text-zinc-500">
                Have a Tribe Pass?{' '}
                <button
                  type="button"
                  onClick={onOpenRewards}
                  className="font-semibold text-[#523018] hover:underline cursor-pointer"
                >
                  Sign in on Rewards
                </button>{' '}
                to collect tokens on orders.
              </div>
            )}
          </div>
        </div>

        {/* Connector Arrow 2 -> 3 */}
        <div
          className="hidden xl:flex items-center justify-center pt-56 text-zinc-400"
          aria-hidden="true"
        >
          <ArrowRight className="w-5 h-5" />
        </div>

        {/* STEP 3: PAYMENT QR / OPTION OF BILLING AMOUNT */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-zinc-200">
            <div className="text-xs font-mono text-zinc-500 tabular-nums">Step 03</div>
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              Payment QR / Option of Billing Amount
            </h2>
          </div>

          {/* Billing Amount Breakdown */}
          <div className="bg-[#F8F8F6] border border-zinc-200 rounded-lg p-4 space-y-2 text-sm tabular-nums">
            <div className="flex items-center justify-between text-zinc-600">
              <span>Items Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-600">
              <span>5% GST (Govt Regulations)</span>
              <span>₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-base font-semibold text-[#141413]">
              <span>Billing Amount</span>
              <span className="text-[#523018]">₹{totalBillingAmount.toFixed(2)}</span>
            </div>
            {memberId && includePassId && estimatedTokens > 0 && (
              <div className="text-xs text-zinc-600 pt-1">
                Estimated Tribe Reward: +{estimatedTokens} TR!BE Tokens
              </div>
            )}
          </div>

          {/* Payment Options Selector */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#141413]">
              Select Payment Option
            </div>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentOption(opt.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-md border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#F3EFEA] border-[#523018] text-[#141413]'
                        : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#141413]">{opt.label}</div>
                    <div className="text-[11px] text-zinc-600 mt-0.5">{opt.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Square Payment QR Box matching the blueprint sketch */}
          {paymentOption === 'upi-qr' && (
            <div className="border border-zinc-200 bg-[#F8F8F6] rounded-lg p-4 flex flex-col items-center text-center gap-3">
              {paymentConfig?.upiId ? (
                totalBillingAmount > 0 && qrDataUrl ? (
                  <>
                    <div className="bg-white p-2.5 border border-zinc-200 rounded-md">
                      <img
                        src={qrDataUrl}
                        alt={`UPI Payment QR for INR ${totalBillingAmount.toFixed(2)}`}
                        className="w-44 h-44 object-contain"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#141413] tabular-nums">
                        Scan to pay ₹{totalBillingAmount.toFixed(2)} to {paymentConfig.payeeName}
                      </div>
                      <div className="flex items-center justify-center gap-2 text-xs font-mono text-zinc-600">
                        <span>{paymentConfig.upiId}</span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="text-[#523018] hover:underline cursor-pointer"
                        >
                          {copiedUpi ? 'Copied' : 'Copy UPI'}
                        </button>
                      </div>
                    </div>
                    <a
                      href={upiPaymentUri}
                      className="px-4 py-2 text-xs font-medium bg-[#141413] hover:bg-zinc-800 text-white rounded-md transition-colors"
                    >
                      Open UPI App
                    </a>
                  </>
                ) : (
                  <div className="py-6 space-y-2">
                    <QrCode className="w-10 h-10 text-zinc-400 mx-auto" aria-hidden="true" />
                    <div className="text-xs font-medium text-zinc-700">
                      Add menu items (+) to generate the Payment QR for your exact bill.
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500">
                      Merchant UPI: {paymentConfig.upiId}
                    </div>
                  </div>
                )
              ) : (
                <div className="py-5 px-2 space-y-2">
                  <QrCode className="w-10 h-10 text-zinc-400 mx-auto" aria-hidden="true" />
                  <div className="text-xs font-semibold text-[#141413]">
                    Counter UPI Payment QR
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Once you tap Send Order below, our Perbirhata counter replies with our official UPI QR for your ₹{totalBillingAmount.toFixed(2)} bill, or choose UPI Scanner at Doorstep / Cash on Delivery.
                  </p>
                </div>
              )}

              {/* Owner/Admin UPI Configuration Box */}
              {isAdmin && (
                <div className="w-full pt-3 border-t border-zinc-200 text-left space-y-2">
                  {editingUpi ? (
                    <form onSubmit={handleSaveAdminUpi} className="space-y-2">
                      <div className="text-[11px] font-semibold text-[#523018]">
                        Admin: Configure Official Cafe UPI QR
                      </div>
                      <input
                        type="text"
                        value={upiInput}
                        onChange={(e) => setUpiInput(e.target.value)}
                        placeholder="merchant-upi@bank"
                        aria-label="Official Cafe UPI ID"
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-zinc-300 rounded-sm focus:border-[#523018] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={payeeInput}
                        onChange={(e) => setPayeeInput(e.target.value)}
                        placeholder="Payee Name"
                        aria-label="Merchant Payee Name"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-zinc-300 rounded-sm focus:border-[#523018] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={upiSaving}
                          className="px-3 py-1.5 text-xs font-medium bg-[#523018] text-white rounded-sm cursor-pointer"
                        >
                          {upiSaving ? 'Saving...' : 'Save UPI QR'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingUpi(false)}
                          className="px-2.5 py-1.5 text-xs border border-zinc-300 bg-white rounded-sm cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-zinc-600">
                        {upiStatus ||
                          (paymentConfig?.upiId
                            ? `Live QR active: ${paymentConfig.upiId}`
                            : 'Admin: Add cafe UPI ID to show live QR')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingUpi(true)}
                        className="font-semibold text-[#523018] hover:underline cursor-pointer shrink-0"
                      >
                        {paymentConfig?.upiId ? 'Edit UPI ID' : 'Set UPI ID'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {validationError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {validationError}
            </p>
          )}

          {/* Final Confirm & Dispatch Buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Send Order &amp; Address on WhatsApp
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={CAFE_CONTACT.phoneHref}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                Call Counter
              </a>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                    Copied Bill
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copy Order Bill
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
