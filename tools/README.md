# Debtix protected Release pipeline

Run the pipeline from the repository root with Node.js and the dependencies in this directory:

```bash
npm --prefix tools ci --ignore-scripts
node tools/protect-release.js ../debtix-original .
```

The pipeline copies the development source first, then safely minifies HTML/CSS, minifies and conservatively obfuscates first-party JavaScript, while preserving public `window.*`, Android bridge, HTML callback, Firebase, and cross-file names. Third-party `assets/vendor/**` files are kept byte-for-byte.

The original unprotected project remains outside this Release copy.
