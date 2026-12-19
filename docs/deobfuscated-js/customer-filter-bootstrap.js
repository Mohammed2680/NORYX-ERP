((()=> {
  'use strict'; const _0x46e1d5=new Set(["paid", "late", "debtor"]), _0x469920=new URLSearchParams(window.location["search"])['get']('filter'); _0x46e1d5.has(_0x469920)&&(window.DEBTIX_INITIAL_CUSTOMER_FILTER=_0x469920, document.querySelectorAll(".chip[data-filter]").forEach(_0x512a12=> {
    _0x512a12.classList["toggle"]("active", _0x512a12.dataset['filter']===_0x469920);
  }));
})());
