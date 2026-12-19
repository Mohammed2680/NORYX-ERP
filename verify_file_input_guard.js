#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = __dirname;
const assets = path.join(root, 'app', 'src', 'main', 'assets');
const protectionPath = process.env.NORYX_INPUT_PROTECTION_PATH || path.join(assets, 'js', 'input-protection.js');

function loadInputProtection() {
  const documentListeners = Object.create(null);
  const windowListeners = Object.create(null);
  const document = {
    readyState: 'loading',
    nodeType: 9,
    body: { tagName: 'BODY' },
    documentElement: { dir: 'rtl', lang: 'ar' },
    querySelectorAll: () => [],
    addEventListener(type, listener) {
      (documentListeners[type] ||= []).push(listener);
    }
  };
  class MutationObserverMock {
    constructor(callback) { this.callback = callback; }
    observe() {}
    disconnect() {}
  }
  const window = {
    addEventListener(type, listener) {
      (windowListeners[type] ||= []).push(listener);
    },
    setTimeout(callback) { callback(); return 1; },
    clearTimeout() {}
  };
  const context = {
    window,
    document,
    MutationObserver: MutationObserverMock,
    Event: class EventMock {},
    console,
    setTimeout: window.setTimeout,
    clearTimeout: window.clearTimeout
  };
  vm.runInNewContext(fs.readFileSync(protectionPath, 'utf8'), context, {
    filename: protectionPath,
    timeout: 2000
  });
  assert.ok(documentListeners.DOMContentLoaded?.length, 'DOMContentLoaded hook registered');
  documentListeners.DOMContentLoaded[0]();
  assert.ok(window.InputProtection, 'InputProtection API initialized');
  return { api: window.InputProtection, documentListeners, windowListeners };
}

function makeInput({ type = 'text', name = '', value = '', inputMode = '', id = '' } = {}) {
  let currentValue = value;
  let writes = 0;
  const attributes = Object.create(null);
  const input = {
    tagName: 'INPUT', type, name, id, inputMode, className: '',
    dataset: {}, style: {},
    selectionStart: null,
    selectionEnd: null,
    get value() { return currentValue; },
    set value(next) {
      writes++;
      if (type.toLowerCase() === 'file' && next !== '') {
        throw new Error("Failed to set the 'value' property on 'HTMLInputElement': This input element accepts a filename, which may only be programmatically set to the empty string.");
      }
      currentValue = next;
    },
    getAttribute(attribute) {
      if (attribute === 'type') return type;
      if (attribute === 'inputmode') return inputMode;
      if (attribute === 'name') return name;
      return attributes[attribute] ?? null;
    },
    setAttribute(attribute, next) { attributes[attribute] = String(next); },
    setCustomValidity() {},
    focus() {},
    setSelectionRange() {}
  };
  Object.defineProperty(input, 'writeCount', { get: () => writes });
  return input;
}

function main() {
  const { api, documentListeners } = loadInputProtection();

  const file = makeInput({
    type: 'file', name: 'image',
    value: 'C:\\fakepath\\مرفق ١٢٣.png'
  });
  const before = file.value;
  api.normalizeField(file);
  assert.equal(file.value, before, 'selected file path/name is preserved');
  assert.equal(file.writeCount, 0, 'file value is never written during normalization');

  const form = {
    querySelectorAll(selector) {
      return /input,textarea,select/.test(selector) ? [file] : [];
    }
  };
  assert.equal(api.validateForm(form), true, 'form validation accepts optional file input without mutating it');
  assert.equal(file.value, before, 'validation preserves selected file');
  assert.equal(file.writeCount, 0, 'validation does not write file value');

  const submit = documentListeners.submit?.[0];
  if (submit) {
    submit({ target: form, preventDefault() { throw new Error('valid form was unexpectedly blocked'); } });
    assert.equal(file.value, before, 'capture-phase submit validation preserves selected file');
  }

  const numeric = makeInput({ type: 'text', name: 'price', inputMode: 'decimal', value: '١٢٣٫٤٥' });
  api.normalizeField(numeric);
  assert.equal(numeric.value, '123.45', 'numeric input normalization remains active');

  const htmlFileInputs = [];
  for (const filePath of walk(assets)) {
    if (!filePath.endsWith('.html')) continue;
    const html = fs.readFileSync(filePath, 'utf8');
    const matches = html.match(/<input\b[^>]*\btype\s*=\s*["']file["'][^>]*>/gi) || [];
    htmlFileInputs.push(...matches);
  }
  assert.equal(htmlFileInputs.length, 6, 'six static file inputs remain present and unchanged');
  assert.ok(!htmlFileInputs.some(tag => /\bvalue\s*=/.test(tag)), 'static file inputs have no value attribute');

  const tradeJs = fs.readFileSync(path.join(assets, 'js', 'trade.js'), 'utf8');
  assert.match(tradeJs, /name=\\x22image\\x22\\x20type=\\x22file/);
  assert.match(tradeJs, /product-image-preview/);
  assert.match(tradeJs, /imageData/);
  console.log('PASS: file input normalization, form validation, submit, text-number compatibility, prior-image preview, and source audit');
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

main();
