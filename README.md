<p align="center">
  <a href="https://veloxthemes.com?utm_source=github&utm_medium=readme"><img alt="Velox Themes: giving agents taste and design direction." src="./.github/assets/banner.jpg" width="100%"></a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0a0a0a?style=flat-square"></a>
  <img alt="6 components" src="https://img.shields.io/badge/components-6-de362a?style=flat-square">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-0a0a0a?style=flat-square">
  <img alt="Works with shadcn/ui" src="https://img.shields.io/badge/works%20with-shadcn%2Fui-0a0a0a?style=flat-square">
  <img alt="Light and dark" src="https://img.shields.io/badge/light%20%26%20dark-yes-0a0a0a?style=flat-square">
</p>

<p align="center">
  <a href="https://veloxthemes.com?utm_source=github&utm_medium=readme"><b>Website</b></a>
  &nbsp;·&nbsp;
  <a href="https://veloxthemes.com/components?utm_source=github&utm_medium=readme"><b>All components</b></a>
  &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;·&nbsp;
  <a href="#theming"><b>Theming</b></a>
  &nbsp;·&nbsp;
  <a href="#license"><b>License</b></a>
</p>

We make sections, components and templates for websites at [Velox Themes](https://veloxthemes.com?utm_source=github&utm_medium=readme). This repository is the part we
open-sourced: **6 animated React components**, free to use in any project under the MIT license. Each one is
plain React with its own scoped CSS and no extra packages. It reads your shadcn/ui colors, fonts and radius, so it looks
like part of your site in light and dark mode. Install with one command, or copy the files by hand.

## Features

- **Your theme, in light and dark.** Each component reads your shadcn/ui colors, fonts and radius through a few CSS
  variables, and follows your `.dark` class. Without a theme, it keeps its original look.
- **Plain React, nothing else.** No animation library, no icon pack, no Tailwind classes inside: React and one scoped
  CSS file per component, so it drops into any project without new dependencies.
- **Content you can change.** Text, numbers and items are props, each with the demo as its default.
- **One command or copy and paste.** Install with the shadcn CLI, or copy a folder from [`components/`](./components).
- **Free for client work.** MIT licensed: use it in personal, commercial and client projects.

## Showcase

Recorded from a fresh Next.js project after installing each component from this repository, in light and dark mode.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://veloxthemes.com/components/rolling-counter?utm_source=github&utm_medium=readme"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/rolling-counter-dark.webp">
<img alt="Rolling Counter: One number, such as a price or a total, whose digits roll up on their own strips with a soft spring as it scrolls into view." src="./.github/assets/showcase/rolling-counter-light.webp" width="100%">
</picture></a>
<br><a href="https://veloxthemes.com/components/rolling-counter?utm_source=github&utm_medium=readme"><b>Rolling Counter</b></a><br>
<sub>One number, such as a price or a total, whose digits roll up on their own strips with a soft spring as it scrolls into view.</sub>
</td>
<td width="50%" valign="top">
<a href="https://veloxthemes.com/components/typewriter-text-effect?utm_source=github&utm_medium=readme"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/typewriter-text-effect-dark.webp">
<img alt="Typewriter Text Effect: A centered headline whose last word types itself letter by letter, rests, erases and types the next one, with a blinking cursor." src="./.github/assets/showcase/typewriter-text-effect-light.webp" width="100%">
</picture></a>
<br><a href="https://veloxthemes.com/components/typewriter-text-effect?utm_source=github&utm_medium=readme"><b>Typewriter Text Effect</b></a><br>
<sub>A centered headline whose last word types itself letter by letter, rests, erases and types the next one, with a blinking cursor.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://veloxthemes.com/components/number-counter?utm_source=github&utm_medium=readme"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/number-counter-dark.webp">
<img alt="Number Counter: A number that counts from a start value to an end value, for stats, prices and milestones." src="./.github/assets/showcase/number-counter-light.webp" width="100%">
</picture></a>
<br><a href="https://veloxthemes.com/components/number-counter?utm_source=github&utm_medium=readme"><b>Number Counter</b></a><br>
<sub>A number that counts from a start value to an end value, for stats, prices and milestones.</sub>
</td>
<td width="50%" valign="top">
<a href="https://veloxthemes.com/components/orbiting-icons?utm_source=github&utm_medium=readme"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/orbiting-icons-dark.webp">
<img alt="Orbiting Icons: Up to eight icon orbs circling a central mark on a tilted ring. Hovering an orb spreads the others apart and reveals its label." src="./.github/assets/showcase/orbiting-icons-light.webp" width="100%">
</picture></a>
<br><a href="https://veloxthemes.com/components/orbiting-icons?utm_source=github&utm_medium=readme"><b>Orbiting Icons</b></a><br>
<sub>Up to eight icon orbs circling a central mark on a tilted ring. Hovering an orb spreads the others apart and reveals its label.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://veloxthemes.com/components/orbiting-cards?utm_source=github&utm_medium=readme"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/orbiting-cards-dark.webp">
<img alt="Orbiting Cards: Six cards that fly out from behind a headline into a tilted ring that turns as visitors scroll." src="./.github/assets/showcase/orbiting-cards-light.webp" width="100%">
</picture></a>
<br><a href="https://veloxthemes.com/components/orbiting-cards?utm_source=github&utm_medium=readme"><b>Orbiting Cards</b></a><br>
<sub>Six cards that fly out from behind a headline into a tilted ring that turns as visitors scroll.</sub>
</td>
<td width="50%" valign="top">
<a href="https://veloxthemes.com/components/wave-carousel?utm_source=github&utm_medium=readme"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/wave-carousel-dark.webp">
<img alt="Wave Carousel: A draggable row of image cards that shrink along a wave away from the centred one, with a ruler that rises under it and an optional click sound." src="./.github/assets/showcase/wave-carousel-light.webp" width="100%">
</picture></a>
<br><a href="https://veloxthemes.com/components/wave-carousel?utm_source=github&utm_medium=readme"><b>Wave Carousel</b></a><br>
<sub>A draggable row of image cards that shrink along a wave away from the centred one, with a ruler that rises under it and an optional click sound.</sub>
</td>
</tr>
</table>

## Contents

- [Features](#features)
- [Showcase](#showcase)
- [Install](#install)
  - [Requirements](#requirements)
  - [With the shadcn CLI](#with-the-shadcn-cli)
  - [Copy and paste](#copy-and-paste)
- [Usage](#usage)
- [Theming](#theming)
- [Components](#components)
- [Repository layout](#repository-layout)
- [More from Velox Themes](#more-from-velox-themes)
- [License](#license)

## Install

### Requirements

- **React 19** with TypeScript, in **Next.js** (App Router) or **Vite**
- **[shadcn/ui](https://ui.shadcn.com)** set up with Tailwind v4, for the one-command install and the theme colors
- The `@/*` import alias (Next.js and shadcn set it up by default)

No other packages: the components use only React. Fonts load from Google Fonts.

### With the shadcn CLI

```bash
npx shadcn@latest add velox-themes/ui/rolling-counter
```

The files land in `components/velox-themes/<name>/`. The first install also adds the Velox Themes theme to your global
CSS (see [Theming](#theming)). Add several at once:

```bash
npx shadcn@latest add velox-themes/ui/rolling-counter velox-themes/ui/typewriter-text-effect velox-themes/ui/number-counter velox-themes/ui/orbiting-icons velox-themes/ui/orbiting-cards velox-themes/ui/wave-carousel
```

### Copy and paste

Copy a folder from [`components/`](./components) into your project. To give it your shadcn colors, add the CSS block
from [Theming](#theming) to your global stylesheet; without it, each component keeps its own original look.

## Usage

Every prop has a default, so the component renders its demo with no props at all. Open its `.tsx` file to see what
you can change.

```tsx
import RollingCounter from "@/components/velox-themes/rolling-counter/RollingCounter";

export default function Pricing() {
  return <RollingCounter />;
}
```

## Theming

The components read a small set of `--vx-*` design roles, each with the component's original value as a fallback. The
theme the CLI adds points those roles at your shadcn tokens, so a component follows your palette and your `.dark`
class:

```css
@layer base {
  :root, .dark {
    --vx-canvas: var(--background);
    --vx-surface: var(--card);
    --vx-surface-alt: var(--muted);
    --vx-text: var(--foreground);
    --vx-text-body: var(--foreground);
    --vx-text-muted: var(--muted-foreground);
    --vx-inverse: var(--foreground);
    --vx-text-inverse: var(--background);
    --vx-scrim: color-mix(in oklab, var(--background) 60%, transparent);
    --vx-border: var(--border);
    --vx-border-strong: var(--input);
    --vx-focus: var(--ring);
    --vx-action-bg: var(--primary);
    --vx-action-text: var(--primary-foreground);
    --vx-action-bg-hover: color-mix(in oklab, var(--primary) 90%, transparent);
    --vx-action-border: var(--primary);
    --vx-action-2-bg: var(--secondary);
    --vx-action-2-text: var(--secondary-foreground);
    --vx-action-2-border: var(--border);
    --vx-link: var(--primary);
    --vx-link-hover: var(--primary);
    --vx-highlight: var(--primary);
    --vx-highlight-2: var(--primary);
    --vx-font-display: var(--font-sans);
    --vx-font-heading: var(--font-sans);
    --vx-font-body: var(--font-sans);
    --vx-font-label: var(--font-sans);
    --vx-font-meta: var(--font-sans);
    --vx-radius-xs: calc(var(--radius) * 0.6);
    --vx-radius-sm: calc(var(--radius) * 0.8);
    --vx-radius-md: calc(var(--radius) * 1.4);
    --vx-radius-lg: calc(var(--radius) * 1.8);
    --vx-action-radius: calc(var(--radius) * 0.8);
  }
}
```

Leave a role out and that part keeps the component's own look. Change a token in your shadcn theme and every Velox
component follows.

## Components

| Component | Install | What it does |
| --- | --- | --- |
| [Rolling Counter](https://veloxthemes.com/components/rolling-counter?utm_source=github&utm_medium=readme) | `npx shadcn@latest add velox-themes/ui/rolling-counter` | One number, such as a price or a total, whose digits roll up on their own strips with a soft spring as it scrolls into view. |
| [Typewriter Text Effect](https://veloxthemes.com/components/typewriter-text-effect?utm_source=github&utm_medium=readme) | `npx shadcn@latest add velox-themes/ui/typewriter-text-effect` | A centered headline whose last word types itself letter by letter, rests, erases and types the next one, with a blinking cursor. |
| [Number Counter](https://veloxthemes.com/components/number-counter?utm_source=github&utm_medium=readme) | `npx shadcn@latest add velox-themes/ui/number-counter` | A number that counts from a start value to an end value, for stats, prices and milestones. |
| [Orbiting Icons](https://veloxthemes.com/components/orbiting-icons?utm_source=github&utm_medium=readme) | `npx shadcn@latest add velox-themes/ui/orbiting-icons` | Up to eight icon orbs circling a central mark on a tilted ring. Hovering an orb spreads the others apart and reveals its label. |
| [Orbiting Cards](https://veloxthemes.com/components/orbiting-cards?utm_source=github&utm_medium=readme) | `npx shadcn@latest add velox-themes/ui/orbiting-cards` | Six cards that fly out from behind a headline into a tilted ring that turns as visitors scroll. |
| [Wave Carousel](https://veloxthemes.com/components/wave-carousel?utm_source=github&utm_medium=readme) | `npx shadcn@latest add velox-themes/ui/wave-carousel` | A draggable row of image cards that shrink along a wave away from the centred one, with a ruler that rises under it and an optional click sound. |

## Repository layout

```
components/<name>/   the component's files and its LICENSE
registry.json        what the shadcn CLI reads to install from this repository
images/              default images a component loads (Wave Carousel's photos)
.github/assets/      the banner and showcase recordings
```

The code is generated from the same reviewed source as the Velox Themes library, so a fix there lands here too.

## More from Velox Themes

These are a few of the free items from Velox Themes. More sections, components and full templates, with live previews,
copy to HTML, React and Framer, and an MCP server for AI tools, are at [veloxthemes.com](https://veloxthemes.com?utm_source=github&utm_medium=readme).

## License

[MIT](./LICENSE), Velox Themes. Each component folder carries its own LICENSE. Orbiting Cards also includes Phosphor
icon paths (MIT, Phosphor Icons), named in its LICENSE. Wave Carousel's default images in [`images/`](./images) are free
photos from [Lummi](https://www.lummi.ai), under the [Lummi License](https://www.lummi.ai/license), not MIT.
