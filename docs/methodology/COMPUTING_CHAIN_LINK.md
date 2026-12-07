# Computing: one consistent, chain-linked processing series (December 2026)

## The problem

Until v4.1.1 the processing sub-series (60% of the computing sector) joined two different measures:

- **to 2007:** the record-low Linpack cost of complete systems (Cray X-MP 1984, Beowulf clusters, KLAT2, Microwulf), measured in 64-bit Linpack GFLOPS;
- **from 2011:** consumer GPU **peak single-precision (FP32)** specs, some priced as full systems and some as bare cards.

Peak FP32 on a GPU is tens of times higher than measured 64-bit Linpack on the same money, so the switch counted a change of yardstick as a price decline. That produced the "9 million×" computing figure.

## The fix: chain-linking

Price statisticians handle a change of measure by **chain-linking**: each measure is used only for the period it covers, and the two are joined in a year where both exist. Only changes *within* a measure count as price change.

- **1990–2007:** Linpack record series, unchanged (1990 is still interpolated between 1984 and 1997). The 2003 KASY0 row is now excluded: its record is 32-bit HPL, not 64-bit.
- **2007–2025:** launch price per peak FP32 GFLOPS of NVIDIA's mid-range GeForce card in each generation (one vendor, one product tier, one spec convention: 2 × CUDA cores × boost clock, at launch MSRP).
- **Link year 2007:** Microwulf ($48.31 per Linpack GFLOPS, Aug 2007) and the GeForce 8800 GT ($199 / 336 GFLOPS = $0.592, Oct 2007).

| Year | Card | Launch MSRP | Peak FP32 GFLOPS | $/GFLOPS |
|---|---|---|---|---|
| 2007 | GeForce 8800 GT | $199 (low end of NVIDIA's $199–$259) | 336 | 0.592 |
| 2010 | GTX 470 | $349 | 1,088.6 | 0.321 |
| 2012 | GTX 670 | $399 | 2,634.2 | 0.151 |
| 2013 | GTX 770 | $399 (Wikipedia shows the later $329 cut) | 3,333.1 | 0.120 |
| 2014 | GTX 970 | $329 | 3,920.4 | 0.0839 |
| 2016 | GTX 1070 | $379 | 6,462.7 | 0.0586 |
| 2018 | RTX 2070 | $499 | 7,465 | 0.0668 |
| 2020 | RTX 3070 | $499 | 20,314 | 0.0246 |
| 2023 | RTX 4070 | $599 | 29,146 | 0.0206 |
| 2025 | RTX 5070 | $549 | 30,717 | 0.0179 |

Every launch price was checked on 2026-12-07 against an NVIDIA release or a launch-day review (list in `computing_power.csv` and in the method page). One correction: Wikipedia gives $329 for the GTX 770, but NVIDIA's 30 May 2013 release and launch reviews say $399; $329 was a later cut. Other sources: NVIDIA press release, 29 Oct 2007 (8800 GT price range, 112 stream processors at 1.5 GHz); NVIDIA RTX 5070 product page (retrieved 2026-12-07: $549, 6,144 CUDA cores, 2.51 GHz boost); Wikipedia "List of Nvidia graphics processing units" (retrieved 2026-12-07) for the other MSRPs and FP32 figures. Where the cards also appear in Epoch AI's CC BY 4.0 Machine Learning Hardware dataset, the FP32 convention matches (for example RTX 4090: 82.6 TFLOPS in both).

Result: processing **~20,000×** cheaper 1990–2007 and **~33×** 2007–2025, so **~660,000×** overall (it was ~78 million×). The computing sector becomes **~530,000×** cheaper (it was ~9.3 million×).

## Why this option

| Option | Verdict |
|---|---|
| Epoch AI, "Trends in GPU price-performance" (470 GPUs, 2006–2021) | Best study, but Epoch states it cannot publish the dataset. Used only as a cross-check on the rate. |
| Epoch AI Machine Learning Hardware dataset (CC BY 4.0) | Free and licensed, but starts in 2008 and is mostly data-centre and flagship cards. Used as a convention cross-check. |
| AI Impacts cost-of-computing pages | Good long-run context, but the data is compiled from mixed sources with no stated licence. Used as a cross-check on the rate. |
| Nordhaus (2007) | Consistent to about 2006 but in a different unit (MSOPS); AI Impacts notes a level discrepancy. Not used. |
| 64-bit throughout | Consumer GPUs throttle FP64 on purpose (1/32 or 1/64 rate), so a "cheapest FP64" series after 2010 would track product segmentation, not technology. Not used. |
| **Chain-link the Linpack records to one GPU product tier (chosen)** | Every point is a public launch price and a vendor spec, the tier is the same at both ends, and the 2007 link uses real 2007 products. It is also near the conservative end of the alternatives below. |

## Sensitivity (computing sector and headline, 2025)

| Variant (2007→2025 FP32 multiple) | Computing × | Index 2025 | Headline |
|---|---|---|---|
| **Published: 8800 GT $199 → RTX 5070 (33×)** | **~530,000** | **0.082** | **−99.92%** |
| 8800 GT at $259 (top of launch range) (43×) | ~620,000 | 0.078 | −99.92% |
| 2025 endpoint AMD RX 9070 XT, $0.0123 (48×) | ~660,000 | 0.077 | −99.92% |
| Top-tier x80 cards: 8800 GTX → RTX 5080 (98×) | ~1.0 million | 0.068 | −99.93% |
| Epoch AI average-GPU trend, doubling every 2.46 yr (160×) | ~1.4 million | 0.062 | −99.94% |
| AI Impacts frontier, 10× per 16 yr (13×) | ~310,000 | 0.096 | −99.90% |
| AI Impacts frontier, 10× per 10 yr (63×) | ~780,000 | 0.073 | −99.93% |

The headline stays between −99.90% and −99.94% in every case.

## Limits and what was not verified

- Peak FP32 figures are vendor specs (2 × cores × boost clock) as tabulated by Wikipedia; launch prices were each checked against NVIDIA or a launch review, but the core counts and clocks were spot-checked only (GTX 470, 670, 970, 3070, 4070, 5070).
- Launch MSRP is not street price. RTX 5070 cards sold above $549 for much of 2025; GTX 1070 and RTX 2070 Founders Editions cost $70–$100 more than the partner-card MSRP used here.
- 2007 is the only join year, so any error in the 8800 GT or Microwulf figures scales every later year. The sensitivity table above sizes that.
- The pre-2007 Linpack records are from Wikipedia's FLOPS cost table (secondary); 1990 is interpolated.
