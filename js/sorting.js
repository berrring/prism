export function makeArray(n = 48) {
  return Array.from({ length: n }, (_, i) => Math.round(((i + 1) / n) * 100)).sort(() => Math.random() - 0.5);
}

export function recordSort(input, algo) {
  const a = [...input];
  const frames = [];
  let comps = 0, swaps = 0;
  const snap = (hi = -1, lo = -1) => frames.push({ arr: [...a], hi, lo, comps, swaps });

  if (algo === 'quick') {
    const qs = (l, r) => {
      if (l >= r) return;
      const p = a[r]; let i = l;
      for (let j = l; j < r; j++) {
        comps++; snap(j, r);
        if (a[j] < p) { [a[i], a[j]] = [a[j], a[i]]; swaps++; i++; snap(i, j); }
      }
      [a[i], a[r]] = [a[r], a[i]]; swaps++; snap(i, r);
      qs(l, i - 1); qs(i + 1, r);
    };
    qs(0, a.length - 1);
  } else if (algo === 'merge') {
    const ms = (l, r) => {
      if (l >= r) return;
      const m = (l + r) >> 1; ms(l, m); ms(m + 1, r);
      const tmp = []; let i = l, j = m + 1;
      while (i <= m && j <= r) { comps++; tmp.push(a[i] <= a[j] ? a[i++] : a[j++]); }
      while (i <= m) tmp.push(a[i++]);
      while (j <= r) tmp.push(a[j++]);
      for (let k = 0; k < tmp.length; k++) { a[l + k] = tmp[k]; swaps++; snap(l + k, m); }
    };
    ms(0, a.length - 1);
  } else if (algo === 'heap') {
    const n = a.length;
    const heapify = (sz, i) => {
      let mx = i, l = 2 * i + 1, r = 2 * i + 2;
      if (l < sz && (++comps, a[l] > a[mx])) mx = l;
      if (r < sz && (++comps, a[r] > a[mx])) mx = r;
      if (mx !== i) { [a[i], a[mx]] = [a[mx], a[i]]; swaps++; snap(i, mx); heapify(sz, mx); }
    };
    for (let i = (n >> 1) - 1; i >= 0; i--) heapify(n, i);
    for (let i = n - 1; i > 0; i--) { [a[0], a[i]] = [a[i], a[0]]; swaps++; snap(0, i); heapify(i, 0); }
  } else {
    for (let gap = a.length >> 1; gap > 0; gap >>= 1) {
      for (let i = gap; i < a.length; i++) {
        const tmp = a[i]; let j = i;
        while (j >= gap && (++comps, a[j - gap] > tmp)) { a[j] = a[j - gap]; swaps++; j -= gap; snap(j, i); }
        a[j] = tmp; snap(j, i);
      }
    }
  }
  snap(-1, -1);
  return { frames, comps, swaps };
}
