In January 2025, the cheapest way to get an AI model to a 75% score on GPQA Diamond, a multiple-choice exam of PhD-level physics, chemistry and biology, cost about **30 cents per question**. Just under eighteen months later, the same score cost about **four hundredths of a penny**. Epoch AI, which measured it, calls that "a 725-fold drop in the price of thought in under 18 months" ([Emberson and Roodman, Epoch AI, 22 September 2026](https://epoch.ai/publications/the-plunging-price-of-thought)).

In October 2026, US consumer prices rose **0.4%** in a single month, after **0.6%** in September ([BLS, CPI release, 10 November 2026](https://www.bls.gov/news.release/cpi.nr0.htm)).

Both numbers are true. This site exists to measure the distance between them.

## The fastest curve we have seen

The Deflation Index tracks what a dollar buys in four technology inputs: compute, bandwidth, solar kilowatt-hours and battery storage. Across those four, cost per unit of capability fell **99.97%** from 1990 to 2025. Over the same years, CPI-U rose **150%** ([the index, v4.0, data through 2025](/method.html)). Those are the two lines on our homepage, and the space between them is what we call [the abundance gap](/stories/the-abundance-gap.html).

AI inference is not in that index. We have now added it beside the index as a [companion series](/ai-price-of-capability.html), because it is the steepest price decline we have seen.

Epoch AI's report estimates that since 2023 the cost of reaching a given level of AI performance has fallen about **47% per quarter, or roughly 13× per year**. By their comparison, that is four times faster than DNA sequencing, six times faster than compute, 18 times faster than lithium batteries, and 54 times faster than electricity in the century to 1973 ([Epoch AI, 2026](https://epoch.ai/publications/the-plunging-price-of-thought)). Epoch's own figures for the older curves, after inflation adjustment, give a sense of scale: lithium batteries fell about 3.6% per quarter from 1991 to 2024, compute about 9.9% per quarter from 1940 to 2001, and the cost of sequencing a human genome about 14.2% per quarter from 2001 to 2022 ([Epoch AI, Figure 1 data](https://github.com/droodman/inference-cost)).

Investors who follow this see the same thing. ARK Invest's *Big Ideas 2026* says that "by some measures, inference costs have dropped more than 99% in the past year", and that demand for compute on OpenRouter, a common gateway to many models, "has increased 25-fold since December 2024" ([ARK Invest, Big Ideas 2026, data as of 13 January 2026](https://research.ark-invest.com/hubfs/1_Download_Files_ARK-Invest/Big_Ideas/ARKInvest%20BigIdeas2026.pdf)).

## Why it stays beside the index, not inside it

We are deliberately not folding AI into the 1990-based composite. Three reasons.

First, the series is short. Epoch's main estimate covers about three years, and Epoch says plainly that "our data are incomplete and noisy." Our index is built from series that start "when defensible measurement starts" and run for decades. Three years of the fastest price decline on record would swamp everything else, and we would be measuring a burst, not a trend.

Second, the unit is unusual. Every sector in the index prices a physical quantity: a GFLOP, a megabit per second, a kilowatt-hour. Epoch prices a *score on a test*. In their words, the "price of thought" is "more ambiguous than, say, the 'price of electricity'". They also flag "benchmaxxing", meaning models may be trained to do well on known tests, so benchmark gains can run ahead of useful work.

Third, nobody actually pays the frontier price. Epoch's curve follows the single cheapest model that reaches each level, which "implicitly posit[s] an AI user who relentlessly searches for the most cost-effective model for each task," something real users don't do. That is the same distinction the index already makes between input-layer prices and what households pay. Wholesale internet transit is not your broadband bill, and the cheapest model on a benchmark is not your software subscription.

So AI goes on its own page, with its own caveats, credited to the people who measured it. We think that is more useful than a bigger headline number.

## The inputs got more expensive

This is the part of the 2026 story a simple "technology makes everything cheaper" account misses. Epoch's report says it outright: the AI boom is "powerful enough to raise prices for the inputs it demands: chips, power, even the labor of electricians."

Our own data show it. In the v4.0 record, memory and storage prices **rose** from late 2025 on AI data-center demand, after decades of falling. Utility-scale solar's levelized cost has been flat since 2023 and, in nominal terms, has risen. Battery packs stalled for three years before falling again to $108 per kWh in 2025 ([Deflation Index changelog, v4.0.0, 13 July 2026](https://github.com/deflation-index/deflation-index/blob/main/docs/operations/CHANGELOG.md)).

So output prices are collapsing while some input prices climb. Both happen in the same industry at the same time. If you only watch output prices, you will expect a deflationary future to arrive on its own. If you only watch inputs, you will miss the fastest price drop on record.

## Where the gap lives

Why doesn't a 725-fold drop in the price of a hard exam answer show up at the grocery store?

Part of it is basket weight. Most household spending goes on things these cost curves barely touch: housing, healthcare, education, food. In the October 2026 CPI, shelter alone accounted for "over thirty percent of the monthly all items increase." The communication index, the part of the basket closest to what our index measures, was among "the small number of major indexes that decreased" that month ([BLS, 10 November 2026](https://www.bls.gov/news.release/cpi.nr0.htm)). The falling line is in the data. It is just a small share of the bill.

Part of it is measurement. BLS could not publish a twelve-month inflation rate for October 2026 at all, because it "did not collect survey data for October 2025 because of a lapse in appropriations" ([BLS, 10 November 2026](https://www.bls.gov/news.release/cpi.nr0.htm)). Even the most-watched price series has holes. A new category like AI inference has no long official series yet.

And part of it depends on how you count. Gale Pooley's reading of Mark Perry's "Chart of the Century" compares prices with wages instead of with dollars. From January 2000 to December 2025, the CPI rose **92.6%** while average hourly wages rose **131.1%**, so the time it takes to earn the CPI basket fell **16.7%**. Ten of the fourteen items tracked rose in dollar prices, but only five became more expensive in hours of work ([Pooley, HumanProgress, 27 January 2026](https://humanprogress.org/rethinking-the-cost-of-living-with-mark-perrys-chart-of-the-century/)). The abundance is real. It reaches people unevenly, and slowly, through the items that make up most of a household's spending.

## What we will watch

The index keeps doing what it has done since its audit: four input-layer series, each sourced, each starting when measurement starts, updated as the source series publish. The AI companion series will be refreshed from Epoch AI's public data when they update it, with every row traceable and the licence stated.

The question has not changed since the first version of this site. Technology keeps producing abundance, and AI is now producing it faster than anything measured before. **Where does that abundance go, and how much of it reaches the people who pay the bills?** We don't know yet, so we keep measuring both lines.

---

*Sources, in order of use: Luke Emberson and David Roodman, ["The plunging price of thought"](https://epoch.ai/publications/the-plunging-price-of-thought), Epoch AI, 22 September 2026, updated 23 September 2026 (CC BY 4.0; data at [github.com/droodman/inference-cost](https://github.com/droodman/inference-cost)). U.S. Bureau of Labor Statistics, [Consumer Price Index, October 2026](https://www.bls.gov/news.release/cpi.nr0.htm), 10 November 2026. The Deflation Index, [method](/method.html) and [changelog](https://github.com/deflation-index/deflation-index/blob/main/docs/operations/CHANGELOG.md) (v4.0 data, 13 July 2026). ARK Invest, [Big Ideas 2026](https://research.ark-invest.com/hubfs/1_Download_Files_ARK-Invest/Big_Ideas/ARKInvest%20BigIdeas2026.pdf), data as of 13 January 2026. Gale L. Pooley, ["Rethinking the Cost of Living with Mark Perry's 'Chart of the Century'"](https://humanprogress.org/rethinking-the-cost-of-living-with-mark-perrys-chart-of-the-century/), HumanProgress, 27 January 2026.*
