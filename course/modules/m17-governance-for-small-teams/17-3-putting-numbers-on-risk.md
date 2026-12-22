# Lesson 17.3 · Putting numbers on risk

**Covers:** loss per year as frequency times loss; ranges instead of single numbers; a small Monte Carlo simulation in Python; comparing a fix with its cost; where the numbers mislead. **Does not cover:** writing a risk as a sentence and the one-to-three scales ([Lesson 1.2](../m01-security-concepts/1-2-risk-likelihood-impact-and-what-to-do-about-it.md)); scoring a known software flaw ([Lesson 14.1](../m14-testing-your-own-systems/14-1-vulnerability-management-cvss-epss-and-kev.md)).

## 1 · The idea

"How long to drive there?" A single number, "40 minutes", hides the traffic. "Between 30 and 75, usually about 40" tells you when to leave for something that matters.

In [Lesson 1.2](../m01-security-concepts/1-2-risk-likelihood-impact-and-what-to-do-about-it.md) you scored likelihood and impact from 1 to 3. That sorts a list. It cannot answer "is a fix that costs 3,000 a year worth it?". For that you need two estimates in real units:

- **Frequency**: how many times a year the event happens. 0.1 means about once in ten years.
- **Loss**: what one event costs, in money: time, refunds, lost customers, outside help.

Frequency times loss gives the **expected loss per year**, the average over many imagined years.

**Use ranges.** You don't know these numbers, so don't pretend. Say "between 0.1 and 0.5 times a year" and "one event costs between 5,000 and 200,000, nine times in ten". All numbers here are samples.

**Run it many times.** A **Monte Carlo simulation** lets the computer play one year, drawing a frequency and losses from your ranges, and then repeat it 100,000 times. What you get is not one answer but a spread: how often nothing happens, the average, and how bad the bad years are.

The loss is drawn from a **lognormal** shape: most events cost a modest amount and a few cost many times more. That is a choice made by the person writing the model. A different shape gives different bad years.

**The average is not what happens.** In the sample below, three years in four have no event at all. The average of about 17,800 is a sum that almost no single year shows. Some years cost nothing; one in twenty costs about 100,000 or more. A team that can't survive the bad year should plan for that, whatever the average says.

**Comparing a fix.** Run the model with and without the control. If the fix lowers the frequency, the drop in expected loss is its benefit per year. Compare that with its cost, including the hours to keep it working.

## 2 · Why it matters

- **It makes the argument concrete.** "About 14,000 a year less, for 3,000" is a question a manager can answer.
- **Ranges show what you don't know.** A wide result is honest, and tells you which estimate to improve.
- **The numbers can mislead.** Two decimals on a guess look like a measurement. Rare, huge events are the hardest to estimate and can matter most.
- **Money does not hold everything.** Harm to a person whose data leaked does not fit neatly in your loss figure.

## 3 · Try it

Twenty minutes. The script uses only Python's standard library.

1. Save this as `~/security-practice/notes/risk_sim.py`:

```python
"""Frequency times loss, with ranges, run many times. All numbers are samples."""
import math
import random


def poisson(rng, rate):
    # how many times it happens in one year, when it happens `rate` times a year on average
    limit, count, p = math.exp(-rate), 0, rng.random()
    while p > limit:
        count += 1
        p *= rng.random()
    return count


def loss(rng, low, high):
    # 9 times in 10 the loss is between low and high; now and then it is far above
    mu = (math.log(low) + math.log(high)) / 2
    sigma = (math.log(high) - math.log(low)) / 3.29
    return rng.lognormvariate(mu, sigma)


def simulate(rate_low, rate_high, loss_low, loss_high, years=100_000, seed=1):
    rng = random.Random(seed)
    totals = []
    for _ in range(years):
        rate = rng.uniform(rate_low, rate_high)
        totals.append(sum(loss(rng, loss_low, loss_high) for _ in range(poisson(rng, rate))))
    totals.sort()
    print(f"  years with at least one event: {sum(t > 0 for t in totals) / years:.0%}")
    print(f"  average loss per year:         {sum(totals) / years:,.0f}")
    print(f"  middle year (median):          {totals[years // 2]:,.0f}")
    print(f"  1 year in 20 is worse than:    {totals[int(years * 0.95)]:,.0f}")
    print(f"  1 year in 100 is worse than:   {totals[int(years * 0.99)]:,.0f}")


print("today:")
simulate(0.1, 0.5, 5_000, 200_000)
print("with the fix:")
simulate(0.02, 0.1, 5_000, 200_000)
print("today, if the biggest loss guess is 500,000:")
simulate(0.1, 0.5, 5_000, 500_000)
```

2. Run it:

```bash
python3 ~/security-practice/notes/risk_sim.py
```

3. Do the code card. You write the simulation yourself and return the three figures.

4. Take the ticket-search risk from your register. Write your own two ranges next to it, and one sentence on where each came from.

**What you should see:** (2) Three blocks. Today: events in `25%` of years, average `17,770`, median `0`, one year in 20 worse than `99,913`, one in 100 worse than `263,329`. With the fix: `6%`, `3,432`, `0`, `9,478`, `93,511`. With the larger loss guess: `25%`, `39,881`, `0`, `202,200`, `675,050`. (3) The card accepts small differences, because chance is involved. (4) Two ranges with a source each. "My guess" is an acceptable source if you write it.

Read the third block again. Only the top of the loss range changed, and the average more than doubled. The answer is only as good as that guess.

## 4 · On your service

1. Take your top risk. Ask two people for a frequency range and a loss range separately, then compare.
2. Write where each number came from: your incident history, a supplier's price, a guess.
3. Run it with and without the fix. Report the spread, not only the average.
4. Do not send a figure outside the team as a forecast. It is a sample from your assumptions.

Questions to bring to the team: Which estimate would change the decision if it were wrong? What bad year could we not absorb? Which harm is missing from the money?

## 5 · Check yourself

1. How do you get expected loss per year? **Multiply how often it happens in a year by what one event costs.**
2. Why use ranges? **The inputs are uncertain, and a single number hides that.**
3. Why can the average mislead? **Most years may cost nothing while a few cost far more than the average.**
4. What does the simulation not give you? **Better inputs: it only shows what your assumptions imply.**

## 6 · Record note

In section 17 of your [Security record](../../kit/security-record.md), write for your top risk the two ranges, their sources, the average and the one-in-20 year. Mark it guess (?) until real history supports it.

<details>

<summary>Sources and further reading</summary>

- NIST SP 800-30 Rev. 1, Guide for Conducting Risk Assessments: https://csrc.nist.gov/pubs/sp/800/30/r1/final

All text, code and examples in this lesson are original. roadmap.sh (Cyber Security, API Security Best Practices, DevSecOps) gave the topic names only.

</details>

<details>

<summary>Video script</summary>

How long to drive there? Forty minutes hides the traffic. Between thirty and seventy five, usually forty, tells you when to leave.

Before, you scored likelihood and impact from one to three. That sorts a list, but it can't say whether a fix is worth its price. For that you need two estimates. Frequency, how many times a year it happens. And loss, what one event costs in money. Frequency times loss is the expected loss per year.

You don't know these numbers, so use ranges. All of ours are samples. For example, between once in ten years and once in two years, and between five thousand and two hundred thousand per event, nine times in ten.

A Monte Carlo simulation plays one year, drawing from your ranges, then repeats it a hundred thousand times. You get a spread, not one answer. The losses follow a shape where most events are modest and a few cost many times more. That shape is a choice, and a different one gives different bad years.

The average is not what happens. In the sample, three years in four have no event at all. The average is about seventeen thousand eight hundred, while one year in twenty costs about a hundred thousand or more.

Some years cost nothing. A team that can not survive the bad year should plan for it, whatever the average says.

Run it with and without a fix to see what the fix is worth, and compare that with its cost, including the hours to keep it working.

This helps a manager decide, and ranges show what you don't know. But it can mislead. A precise looking figure can sit on a guess, and money doesn't capture harm to a person.

In the exercise, you run a short script. With the fix, the average falls to about three thousand four hundred. Then you change only the top of the loss range, and the average more than doubles. Then you write the simulation yourself, and add your own ranges for one risk.

On your service, ask two people for ranges separately, write where each number came from, and report the spread. Then ask which estimate would change the decision if it were wrong, and which bad year you couldn't absorb. Don't send it outside the team as a forecast.

</details>
