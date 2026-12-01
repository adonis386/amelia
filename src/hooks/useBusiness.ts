import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDatabase } from '../db/database';
import { useAmeliaStore } from '../store/useAmeliaStore';
import type {
  BusinessItem,
  CompletePosSaleInput,
  CreateBusinessItemInput,
  CreateCustomerInput,
  CreateSupplierInput,
  Customer,
  PosSale,
  SalePaymentStatus,
  Supplier,
} from '../types/amelia';
import {
  calculateTransactionConversion,
  convertCurrency,
  generateLocalId,
  roundMoney,
} from '../utils/currency';

export function useBusiness() {
  const accounts = useAmeliaStore((s) => s.accounts);
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const activeRateValue = useAmeliaStore((s) => s.activeRateValue);
  const refreshAll = useAmeliaStore((s) => s.refreshAll);

  const [items, setItems] = useState<BusinessItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<PosSale[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshBusiness = useCallback(async () => {
    setLoading(true);
    try {
      const db = await getDatabase();
      const [itemRows, supplierRows, customerRows, saleRows] = await Promise.all([
        db.getAllAsync<BusinessItem>(
          'SELECT * FROM business_items WHERE active = 1 ORDER BY item_type ASC, name ASC;'
        ),
        db.getAllAsync<Supplier>('SELECT * FROM suppliers ORDER BY name ASC;'),
        db.getAllAsync<Customer>(
          'SELECT * FROM customers ORDER BY balance_due DESC, name ASC;'
        ),
        db.getAllAsync<PosSale>(
          'SELECT * FROM sales ORDER BY date DESC LIMIT 100;'
        ),
      ]);
      setItems(itemRows);
      setSuppliers(supplierRows);
      setCustomers(customerRows);
      setSales(saleRows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshBusiness();
  }, [refreshBusiness]);

  const createItem = useCallback(
    async (input: CreateBusinessItemInput): Promise<BusinessItem> => {
      if (!input.name.trim()) {
        throw new Error('Ingresa el nombre del producto o servicio.');
      }
      if (input.sale_price < 0 || input.cost_price < 0) {
        throw new Error('Los precios no pueden ser negativos.');
      }

      const item: BusinessItem = {
        id: generateLocalId('item'),
        name: input.name.trim(),
        item_type: input.item_type,
        sku: (input.sku ?? '').trim(),
        cost_price: roundMoney(input.cost_price),
        sale_price: roundMoney(input.sale_price),
        currency: input.currency,
        stock_qty:
          input.item_type === 'service'
            ? 0
            : Math.max(0, Math.floor(input.stock_qty ?? 0)),
        supplier_id: input.supplier_id ?? null,
        active: 1,
      };

      const db = await getDatabase();
      const stmt = await db.prepareAsync(
        `INSERT INTO business_items (
          id, name, item_type, sku, cost_price, sale_price, currency, stock_qty, supplier_id, active
        ) VALUES (
          $id, $name, $item_type, $sku, $cost_price, $sale_price, $currency, $stock_qty, $supplier_id, $active
        );`
      );
      try {
        await stmt.executeAsync({
          $id: item.id,
          $name: item.name,
          $item_type: item.item_type,
          $sku: item.sku,
          $cost_price: item.cost_price,
          $sale_price: item.sale_price,
          $currency: item.currency,
          $stock_qty: item.stock_qty,
          $supplier_id: item.supplier_id,
          $active: item.active,
        });
      } finally {
        await stmt.finalizeAsync();
      }

      await refreshBusiness();
      return item;
    },
    [refreshBusiness]
  );

  const adjustStock = useCallback(
    async (itemId: string, delta: number): Promise<void> => {
      const db = await getDatabase();
      await db.runAsync(
        'UPDATE business_items SET stock_qty = MAX(0, stock_qty + ?) WHERE id = ? AND item_type = "product";',
        [Math.trunc(delta), itemId]
      );
      await refreshBusiness();
    },
    [refreshBusiness]
  );

  const deleteItem = useCallback(
    async (itemId: string): Promise<void> => {
      const db = await getDatabase();
      await db.runAsync('UPDATE business_items SET active = 0 WHERE id = ?;', [
        itemId,
      ]);
      await refreshBusiness();
    },
    [refreshBusiness]
  );

  const createSupplier = useCallback(
    async (input: CreateSupplierInput): Promise<Supplier> => {
      if (!input.name.trim()) {
        throw new Error('Ingresa el nombre del proveedor.');
      }
      const supplier: Supplier = {
        id: generateLocalId('sup'),
        name: input.name.trim(),
        phone: (input.phone ?? '').trim(),
        category: (input.category ?? '').trim(),
        notes: (input.notes ?? '').trim(),
      };
      const db = await getDatabase();
      await db.runAsync(
        'INSERT INTO suppliers (id, name, phone, category, notes) VALUES (?, ?, ?, ?, ?);',
        [
          supplier.id,
          supplier.name,
          supplier.phone,
          supplier.category,
          supplier.notes,
        ]
      );
      await refreshBusiness();
      return supplier;
    },
    [refreshBusiness]
  );

  const deleteSupplier = useCallback(
    async (supplierId: string): Promise<void> => {
      const db = await getDatabase();
      await db.runAsync('DELETE FROM suppliers WHERE id = ?;', [supplierId]);
      await refreshBusiness();
    },
    [refreshBusiness]
  );

  const createCustomer = useCallback(
    async (input: CreateCustomerInput): Promise<Customer> => {
      if (!input.name.trim()) {
        throw new Error('Ingresa el nombre del cliente.');
      }
      const customer: Customer = {
        id: generateLocalId('cust'),
        name: input.name.trim(),
        phone: (input.phone ?? '').trim(),
        notes: (input.notes ?? '').trim(),
        balance_due: 0,
      };
      const db = await getDatabase();
      await db.runAsync(
        'INSERT INTO customers (id, name, phone, notes, balance_due) VALUES (?, ?, ?, ?, 0);',
        [customer.id, customer.name, customer.phone, customer.notes]
      );
      await refreshBusiness();
      return customer;
    },
    [refreshBusiness]
  );

  /**
   * Atomic POS checkout:
   * 1. Creates `sales` + `sale_items`
   * 2. Decrements `stock_qty` for physical products (leaves services unchanged)
   * 3. Credits destination wallet + inserts income transaction (updates Patrimonio Neto)
   * 4. Records unpaid remainder into `customers.balance_due` for partial/credit sales
   */
  const completePosSale = useCallback(
    async (input: CompletePosSaleInput): Promise<PosSale> => {
      if (input.lines.length === 0) {
        throw new Error('Agrega al menos un producto o servicio al carrito.');
      }

      const account = accounts.find((a) => a.id === input.account_id);
      if (!account) {
        throw new Error('Selecciona una billetera válida para recibir el pago.');
      }

      // Normalize all cart line prices into the destination wallet's currency
      let totalInAccountCurrency = 0;
      const preparedLines = input.lines.map((line) => {
        const unitPrice = convertCurrency(
          line.item.sale_price,
          line.item.currency,
          account.currency,
          activeRateValue
        );
        const unitCost = convertCurrency(
          line.item.cost_price,
          line.item.currency,
          account.currency,
          activeRateValue
        );
        const subtotal = roundMoney(unitPrice * line.quantity);
        totalInAccountCurrency = roundMoney(totalInAccountCurrency + subtotal);
        return {
          ...line,
          unitPrice,
          unitCost,
          subtotal,
        };
      });

      const paidAmount =
        input.paid_amount !== undefined
          ? roundMoney(
              Math.max(0, Math.min(input.paid_amount, totalInAccountCurrency))
            )
          : totalInAccountCurrency;

      const remainingInAccountCurrency = roundMoney(
        Math.max(0, totalInAccountCurrency - paidAmount)
      );

      if (remainingInAccountCurrency > 0 && !input.customer_id) {
        throw new Error(
          'Selecciona un cliente para registrar un saldo pendiente o pago parcial.'
        );
      }

      const paymentStatus: SalePaymentStatus =
        remainingInAccountCurrency === 0
          ? 'paid'
          : paidAmount > 0
            ? 'partial'
            : 'pending';

      const { exchangeRate, amountInBaseCurrency } =
        calculateTransactionConversion(
          totalInAccountCurrency,
          account.currency,
          baseCurrency,
          activeRateValue
        );

      const now = new Date().toISOString();
      const sale: PosSale = {
        id: generateLocalId('sale'),
        customer_id: input.customer_id ?? null,
        account_id: account.id,
        total_amount: totalInAccountCurrency,
        paid_amount: paidAmount,
        currency: account.currency,
        exchange_rate: exchangeRate,
        amount_in_base_currency: amountInBaseCurrency,
        payment_status: paymentStatus,
        date: now,
        note: (input.note ?? '').trim(),
      };

      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO sales (
            id, customer_id, account_id, total_amount, paid_amount, currency,
            exchange_rate, amount_in_base_currency, payment_status, date, note
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          [
            sale.id,
            sale.customer_id,
            sale.account_id,
            sale.total_amount,
            sale.paid_amount,
            sale.currency,
            sale.exchange_rate,
            sale.amount_in_base_currency,
            sale.payment_status,
            sale.date,
            sale.note,
          ]
        );

        for (const line of preparedLines) {
          await db.runAsync(
            `INSERT INTO sale_items (
              id, sale_id, item_id, item_name, quantity, unit_price, unit_cost, subtotal
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
            [
              generateLocalId('sitem'),
              sale.id,
              line.item.id,
              line.item.name,
              line.quantity,
              line.unitPrice,
              line.unitCost,
              line.subtotal,
            ]
          );

          if (line.item.item_type === 'product') {
            await db.runAsync(
              'UPDATE business_items SET stock_qty = MAX(0, stock_qty - ?) WHERE id = ?;',
              [line.quantity, line.item.id]
            );
          }
        }

        // Credit wallet and record income transaction for the paid portion
        if (paidAmount > 0) {
          const paidConv = calculateTransactionConversion(
            paidAmount,
            account.currency,
            baseCurrency,
            activeRateValue
          );
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
            [paidAmount, account.id]
          );
          await db.runAsync(
            `INSERT INTO transactions (
              id, account_id, category_id, amount, currency, exchange_rate,
              amount_in_base_currency, date, note, type, target_account_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'income', NULL);`,
            [
              generateLocalId('tx'),
              account.id,
              'cat_inc_business',
              paidAmount,
              account.currency,
              paidConv.exchangeRate,
              paidConv.amountInBaseCurrency,
              now,
              sale.note || `Venta POS (${preparedLines.length} ítem${preparedLines.length > 1 ? 's' : ''})`,
            ]
          );
        }

        // Add unpaid portion to customer accounts receivable (normalized in USD)
        if (remainingInAccountCurrency > 0 && sale.customer_id) {
          const dueInUsd = convertCurrency(
            remainingInAccountCurrency,
            account.currency,
            'USD',
            activeRateValue
          );
          await db.runAsync(
            'UPDATE customers SET balance_due = ROUND(balance_due + ?, 2) WHERE id = ?;',
            [dueInUsd, sale.customer_id]
          );
        }
      });

      await Promise.all([refreshBusiness(), refreshAll()]);
      return sale;
    },
    [accounts, activeRateValue, baseCurrency, refreshAll, refreshBusiness]
  );

  /**
   * Records a customer payment toward their outstanding balance_due,
   * crediting the chosen wallet and logging an income transaction atomically.
   */
  const recordCustomerPayment = useCallback(
    async (
      customerId: string,
      accountId: string,
      amountInAccountCurrency: number,
      note = ''
    ): Promise<void> => {
      const normalized = roundMoney(Math.abs(amountInAccountCurrency));
      if (normalized <= 0) {
        throw new Error('El monto del abono debe ser mayor que cero.');
      }

      const account = accounts.find((a) => a.id === accountId);
      if (!account) {
        throw new Error('Selecciona una cuenta válida.');
      }

      const amountUsd = convertCurrency(
        normalized,
        account.currency,
        'USD',
        activeRateValue
      );
      const conv = calculateTransactionConversion(
        normalized,
        account.currency,
        baseCurrency,
        activeRateValue
      );
      const now = new Date().toISOString();

      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO customer_payments (
            id, customer_id, sale_id, account_id, amount, currency, exchange_rate, date, note
          ) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?);`,
          [
            generateLocalId('cpay'),
            customerId,
            account.id,
            normalized,
            account.currency,
            conv.exchangeRate,
            now,
            note.trim() || 'Abono de cliente',
          ]
        );

        await db.runAsync(
          'UPDATE customers SET balance_due = ROUND(MAX(0, balance_due - ?), 2) WHERE id = ?;',
          [amountUsd, customerId]
        );

        await db.runAsync(
          'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
          [normalized, account.id]
        );

        await db.runAsync(
          `INSERT INTO transactions (
            id, account_id, category_id, amount, currency, exchange_rate,
            amount_in_base_currency, date, note, type, target_account_id
          ) VALUES (?, ?, 'cat_inc_business', ?, ?, ?, ?, ?, ?, 'income', NULL);`,
          [
            generateLocalId('tx'),
            account.id,
            normalized,
            account.currency,
            conv.exchangeRate,
            conv.amountInBaseCurrency,
            now,
            note.trim() || 'Pago de cliente',
          ]
        );
      });

      await Promise.all([refreshBusiness(), refreshAll()]);
    },
    [accounts, activeRateValue, baseCurrency, refreshAll, refreshBusiness]
  );

  const kpis = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    let todaySalesBase = 0;
    for (const s of sales) {
      if (s.date.slice(0, 10) === todayStr) {
        todaySalesBase += convertCurrency(
          s.total_amount,
          s.currency,
          baseCurrency,
          activeRateValue
        );
      }
    }

    const totalReceivablesUSD = roundMoney(
      customers.reduce((acc, c) => acc + c.balance_due, 0)
    );
    const lowStockCount = items.filter(
      (i) => i.item_type === 'product' && i.stock_qty <= 5
    ).length;

    return {
      todaySalesBase: roundMoney(todaySalesBase),
      totalReceivablesUSD,
      lowStockCount,
    };
  }, [sales, customers, items, baseCurrency, activeRateValue]);

  return {
    items,
    suppliers,
    customers,
    sales,
    loading,
    kpis,
    refreshBusiness,
    createItem,
    adjustStock,
    deleteItem,
    createSupplier,
    deleteSupplier,
    createCustomer,
    completePosSale,
    recordCustomerPayment,
  };
}
