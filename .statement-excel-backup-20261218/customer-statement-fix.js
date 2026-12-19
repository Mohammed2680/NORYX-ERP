/* NORYX customer statement visibility guard. */
(function () {
  'use strict';
  const q = (s) => document.querySelector(s);
  const ar = () => document.documentElement.lang !== 'en';
  const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function fallbackRender() {
    const section = q('#statementSection');
    const groups = q('#statementGroups');
    const state = window.__DEBTIX_CUSTOMER_PROFILE_STATE__;
    if (!section || !groups || !state) return;
    let parsed;
    try { parsed = typeof state.signature === 'string' ? JSON.parse(state.signature) : state; } catch (_) { parsed = null; }
    const txns = Array.isArray(parsed?.transactions) ? parsed.transactions : (Array.isArray(window.__debtixCustomerTransactions) ? window.__debtixCustomerTransactions : []);
    if (!groups.children.length && txns.length) {
      const code = (txns[0].currencyCode || txns[0].currency || 'UNSPECIFIED').toUpperCase();
      let running = 0;
      const rows = txns.map((tx) => {
        const debt = tx.type === 'debt'; const amount = Number(tx.amount || 0) - (debt ? Number(tx.discount || 0) : 0); running += debt ? amount : -amount;
        return `<tr><td>${esc(tx.date || '—')}</td><td>${esc(debt ? (ar() ? 'دين' : 'Debt') : (ar() ? 'سداد' : 'Payment'))}</td><td>${esc(tx.reason || tx.details || '—')}</td><td>${esc(amount)} ${esc(code)}</td><td>${esc(running)} ${esc(code)}</td></tr>`;
      }).join('');
      groups.innerHTML = `<div class="statement-currency-group"><h3>${esc(code)}</h3><div class="statement-table-wrap"><table class="statement-table"><thead><tr><th>${ar() ? 'التاريخ' : 'Date'}</th><th>${ar() ? 'النوع' : 'Type'}</th><th>${ar() ? 'البيان' : 'Details'}</th><th>${ar() ? 'المبلغ' : 'Amount'}</th><th>${ar() ? 'الرصيد' : 'Balance'}</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    }
    section.hidden = false;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function install() {
    const open = q('#openStatementAction');
    if (!open || open.dataset.noryxStatementGuard) return;
    open.dataset.noryxStatementGuard = '1';
    open.addEventListener('click', () => setTimeout(fallbackRender, 0), true);
  }
  document.addEventListener('DOMContentLoaded', install);
  window.NoryxCustomerStatement = { install, fallbackRender };
})();
