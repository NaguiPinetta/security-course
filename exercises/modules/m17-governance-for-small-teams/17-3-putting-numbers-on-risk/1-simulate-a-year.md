---
title: "Exercise: simulate the yearly loss"
after: "You write the simulation yourself and return the three figures."
timeout: 30
---
Write `simulate(rate, low, high, years, seed)`. `rate` is how often the event happens per year, and `low` and `high` are the loss range. Use the two helpers you are given, with one `random.Random(seed)`.

For each of `years` years, add up the losses of that year's events. Return a dictionary with:

- `"p_any"`: the share of years with at least one event, from 0 to 1;
- `"mean"`: the average yearly loss;
- `"p95"`: the loss that 95 years in 100 stay at or under. Sort the totals and take position `int(years * 0.95)`.

```python starter
import math
import random

def poisson(rng, rate):
    limit, count, p = math.exp(-rate), 0, rng.random()
    while p > limit:
        count += 1
        p *= rng.random()
    return count

def loss(rng, low, high):
    mu = (math.log(low) + math.log(high)) / 2
    sigma = (math.log(high) - math.log(low)) / 3.29
    return rng.lognormvariate(mu, sigma)

def simulate(rate, low, high, years, seed):
    # this is one single guess, not a simulation
    middle = (low + high) / 2
    return {"p_any": rate, "mean": rate * middle, "p95": middle}
```

```python tests
def close(got, want, tolerance, name):
    if not abs(got - want) <= tolerance:
        raise Fail(f"{name} is {got:.3f}; expected about {want}.")

def test_how_often():
    """The share of years with an event"""
    r = simulate(0.5, 5000, 20000, 20000, 1)
    close(r["p_any"], 0.393, 0.02, "p_any")

def test_average():
    """The average loss per year"""
    r = simulate(0.5, 5000, 20000, 20000, 2)
    close(r["mean"], 5464, 450, "mean")

def test_bad_year():
    """A fixed loss of 100: 95 years in 100 stay at or under 200"""
    r = simulate(0.5, 100, 100, 20000, 3)
    expect(round(r["p95"]), 200, "p95 must come from the sorted yearly totals.")
```

```python solution
import math
import random

def poisson(rng, rate):
    limit, count, p = math.exp(-rate), 0, rng.random()
    while p > limit:
        count += 1
        p *= rng.random()
    return count

def loss(rng, low, high):
    mu = (math.log(low) + math.log(high)) / 2
    sigma = (math.log(high) - math.log(low)) / 3.29
    return rng.lognormvariate(mu, sigma)

def simulate(rate, low, high, years, seed):
    rng = random.Random(seed)
    totals = sorted(sum(loss(rng, low, high) for _ in range(poisson(rng, rate))) for _ in range(years))
    return {
        "p_any": sum(t > 0 for t in totals) / years,
        "mean": sum(totals) / years,
        "p95": totals[int(years * 0.95)],
    }
```

```python wrong
# expect: p_any is
import math
import random

def poisson(rng, rate):
    limit, count, p = math.exp(-rate), 0, rng.random()
    while p > limit:
        count += 1
        p *= rng.random()
    return count

def loss(rng, low, high):
    mu = (math.log(low) + math.log(high)) / 2
    sigma = (math.log(high) - math.log(low)) / 3.29
    return rng.lognormvariate(mu, sigma)

def simulate(rate, low, high, years, seed):
    rng = random.Random(seed)
    totals = sorted(loss(rng, low, high) * rate for _ in range(years))
    return {"p_any": sum(t > 0 for t in totals) / years, "mean": sum(totals) / years, "p95": totals[int(years * 0.95)]}
```
