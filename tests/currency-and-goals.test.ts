import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGoalPlan,
  calculateTransactionConversion,
  convertCurrency,
  formatCurrencyAmount,
} from '../src/utils/currency.ts';
import { evaluateFinancialHealth } from '../src/utils/financialHealth.ts';
import { parseBcvHtml } from '../src/services/bcvScraper.ts';

test('convertCurrency converts VES, USD, and USDT accurately', () => {
  assert.equal(convertCurrency(520, 'VES', 'USD', 52), 10);
  assert.equal(convertCurrency(10, 'USD', 'VES', 52), 520);
  assert.equal(convertCurrency(25, 'USDT', 'USD', 52), 25);
  assert.equal(convertCurrency(100, 'USDT', 'VES', 58), 5800);
  assert.equal(convertCurrency(100, 'VES', 'VES', 52), 100);
});

test('calculateTransactionConversion persists rate snapshot and base amount', () => {
  const vesTxToUsd = calculateTransactionConversion(260, 'VES', 'USD', 52);
  assert.equal(vesTxToUsd.exchangeRate, 52);
  assert.equal(vesTxToUsd.amountInBaseCurrency, 5);

  const usdTxToVes = calculateTransactionConversion(20, 'USD', 'VES', 58);
  assert.equal(usdTxToVes.exchangeRate, 58);
  assert.equal(usdTxToVes.amountInBaseCurrency, 1160);

  const usdTxToUsd = calculateTransactionConversion(40, 'USD', 'USD', 58);
  assert.equal(usdTxToUsd.exchangeRate, 1);
  assert.equal(usdTxToUsd.amountInBaseCurrency, 40);
});

test('calculateGoalPlan computes progress and required weekly/monthly pace', () => {
  const now = new Date('2026-01-01T00:00:00.000Z');
  const deadline = new Date('2026-03-02T00:00:00.000Z').toISOString(); // 60 days

  const plan = calculateGoalPlan(
    {
      target_amount: 1000,
      current_amount: 400,
      deadline,
      status: 'active',
    },
    now
  );

  assert.equal(plan.progressPercent, 40);
  assert.equal(plan.remainingAmount, 600);
  assert.equal(plan.daysRemaining, 60);
  assert.equal(plan.isCompleted, false);
  assert.equal(plan.isOverdue, false);
  assert.ok(plan.requiredWeekly > 69 && plan.requiredWeekly < 71);
  assert.ok(plan.requiredMonthly > 300 && plan.requiredMonthly < 310);
});

test('calculateGoalPlan handles completed goals cleanly', () => {
  const plan = calculateGoalPlan({
    target_amount: 500,
    current_amount: 500,
    deadline: new Date('2026-05-01T00:00:00.000Z').toISOString(),
    status: 'completed',
  });

  assert.equal(plan.progressPercent, 100);
  assert.equal(plan.remainingAmount, 0);
  assert.equal(plan.requiredWeekly, 0);
  assert.equal(plan.isCompleted, true);
});

test('formatCurrencyAmount includes explicit currency notation', () => {
  assert.match(formatCurrencyAmount(1250.5, 'USD'), /USD/);
  assert.match(formatCurrencyAmount(1250.5, 'USDT'), /USDT/);
  assert.match(formatCurrencyAmount(1250.5, 'VES'), /Bs\./);
});

test('evaluateFinancialHealth returns happy for positive savings and sad for deficit/negative balance', () => {
  const healthy = evaluateFinancialHealth({
    totalNetWorthUSD: 1200,
    monthlyIncome: 1000,
    monthlyExpense: 650,
    goals: [],
    hasTransactions: true,
  });
  assert.equal(healthy.mood, 'happy');

  const deficit = evaluateFinancialHealth({
    totalNetWorthUSD: 100,
    monthlyIncome: 400,
    monthlyExpense: 700,
    goals: [],
    hasTransactions: true,
  });
  assert.equal(deficit.mood, 'sad');

  const negativeNetWorth = evaluateFinancialHealth({
    totalNetWorthUSD: -50,
    monthlyIncome: 500,
    monthlyExpense: 200,
    goals: [],
    hasTransactions: true,
  });
  assert.equal(negativeNetWorth.mood, 'sad');
});

test('parseBcvHtml extracts USD and EUR rates from bcv.org.ve HTML structure', () => {
  const sampleHtml = `
    <div id="euro" class="col-sm-12">
      <div class="recuadrotsmc">
        <div class="col-sm-6 col-xs-6 centrado"><strong> 56,42180000 </strong></div>
      </div>
    </div>
    <div id="dolar" class="col-sm-12">
      <div class="recuadrotsmc">
        <div class="col-sm-6 col-xs-6 centrado"><strong> 52,18450000 </strong></div>
      </div>
    </div>
  `;
  const parsed = parseBcvHtml(sampleHtml);
  assert.equal(parsed.usd, 52.18);
  assert.equal(parsed.eur, 56.42);
});
