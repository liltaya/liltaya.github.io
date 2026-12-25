---
title: 'Working title: what the reader will be able to do afterwards'
summary: One sentence that says what was measured or decided, and why it matters.
date: 2027-01-01
draft: true
project: forge
tags: [template]
---

This file is a starting point and is never published: `draft: true` keeps it out of the
build. Copy it, rename it, write the note in your own words, and set `draft: false` when
every statement in it is something you can explain and defend.

## The question

What did you want to find out? State it so that it has an answer.

## What I did

The setup, the commands and the parameters, in enough detail that someone else could repeat it.

```bash
forge run examples/scenarios/pump-motor-overheats.json
```

## What came out

Numbers with units, and how they were obtained. Inline maths such as $Q = n\sqrt{H_0 / (k_h + R)}$
and display maths both work:

$$
C_w \dot\theta_w = P_{\text{stator}} + T s - G_{wf}(\theta_w - \theta_f)
$$

## What surprised me

The part of the result you did not expect, and what you now think explains it.

## Limits

What this does not show, and which assumed numbers the result depends on.
