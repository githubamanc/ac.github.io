---
title: A gentle look at the Basel problem
description: Why the sum of the reciprocal squares is π²/6 — and a demo of how maths looks on this site.
date: 2026-11-20
tags: [maths, notes]
---

In 1734 Euler answered a question that had stumped mathematicians for almost a century: what is the exact value of

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = 1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + \cdots \;?
$$

The answer is surprising, because $\pi$ shows up in a problem that seems to have nothing to do with circles.[^1]

:::theorem[Basel problem]
The series of reciprocal squares converges, and
$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}.
$$
:::

## Euler's idea

Euler treated $\frac{\sin x}{x}$ as if it were a polynomial with roots at $x = \pm \pi, \pm 2\pi, \dots$ and wrote it as an infinite product:

$$
\frac{\sin x}{x} = \prod_{n=1}^{\infty}\left(1 - \frac{x^2}{n^2\pi^2}\right).
$$

:::definition[Taylor series]
For a smooth function $f$, its Taylor series about $0$ is
$$
f(x) = \sum_{k \ge 0} \frac{f^{(k)}(0)}{k!}\,x^k.
$$
:::

Expanding $\sin x$ as a Taylor series gives $\frac{\sin x}{x} = 1 - \frac{x^2}{6} + \frac{x^4}{120} - \cdots$. Now compare the coefficients of $x^2$ on both sides.

:::proof
On the right, the $x^2$ coefficient of the product is $-\sum_{n} \frac{1}{n^2 \pi^2}$. On the left it is $-\frac{1}{6}$. Equating the two,
$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}.
$$
:::

Euler's argument wasn't fully rigorous by modern standards — the product formula needed justification that came later from Weierstrass.[^2] But the answer was right, and checking numerically is easy:

```python
import math
s = sum(1 / n**2 for n in range(1, 1_000_000))
print(s, math.pi**2 / 6)   # 1.6449330668 1.6449340668
```

:::remark
The same trick gives $\zeta(4) = \frac{\pi^4}{90}$, and in general $\zeta(2k)$ is a rational multiple of $\pi^{2k}$. Nobody knows a closed form for $\zeta(3)$.
:::

[^1]: Pietro Mengoli posed the problem in 1650. It's named after Basel, the hometown of Euler and the Bernoulli family.
[^2]: The Weierstrass factorisation theorem makes the infinite product rigorous for entire functions.
