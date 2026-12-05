# Themes and appearance

Mariner ships with ten theme packages. A theme controls colours, typography,
and a small set of layout roles: navigation position, density, card shape,
motion, and focus treatment. A package cannot run arbitrary component code.

## Built-in themes

| Theme | Character |
|---|---|
| Mariner Dark | The default: near-black surfaces, soft lavender primary, sea-glass accent |
| Mariner Light | A calm light canvas with a deep teal primary |
| Midnight Cinema | Deep blue-black with warm highlights |
| Paper | Warm off-white, ink-like text, editorial feel |
| Forest | Deep green surfaces and a moss accent |
| Turtle | Muted greens and a compact, rounded shell |
| High Contrast | Maximum separation for low vision |
| Kid | Bright cream and orange, bottom navigation, large targets, rating text hidden |
| Grandparent | Large type, simple rail, high contrast, reduced motion |
| Vaporwave | Saturated neon on a dark grid |

<div class="theme-grid">
  <figure><img src="/themes/mariner-dark.png" alt="Mariner Dark theme" loading="lazy"><figcaption>Mariner Dark</figcaption></figure>
  <figure><img src="/themes/mariner-light.png" alt="Mariner Light theme" loading="lazy"><figcaption>Mariner Light</figcaption></figure>
  <figure><img src="/themes/midnight-cinema.png" alt="Midnight Cinema theme" loading="lazy"><figcaption>Midnight Cinema</figcaption></figure>
  <figure><img src="/themes/paper.png" alt="Paper theme" loading="lazy"><figcaption>Paper</figcaption></figure>
  <figure><img src="/themes/forest.png" alt="Forest theme" loading="lazy"><figcaption>Forest</figcaption></figure>
  <figure><img src="/themes/turtle.png" alt="Turtle theme" loading="lazy"><figcaption>Turtle</figcaption></figure>
  <figure><img src="/themes/high-contrast.png" alt="High Contrast theme" loading="lazy"><figcaption>High Contrast</figcaption></figure>
  <figure><img src="/themes/kid.png" alt="Kid theme" loading="lazy"><figcaption>Kid</figcaption></figure>
  <figure><img src="/themes/grandparent.png" alt="Grandparent theme" loading="lazy"><figcaption>Grandparent</figcaption></figure>
  <figure><img src="/themes/vaporwave.png" alt="Vaporwave theme" loading="lazy"><figcaption>Vaporwave</figcaption></figure>
</div>

## Choosing a theme

Open your profile page and pick a package, then choose **Apply theme**. The
choice is stored on your profile and applies on every device.

Choosing **System default** follows the admin's active theme. The resolution
order is:

1. The profile's chosen theme.
2. The persona preset: `kid` or `grandparent`.
3. The server-wide active theme.

A deleted or unknown theme falls back to the next step instead of failing.

Admins manage the catalogue under **Admin → Appearance**: preview a package,
activate it as the system default, import a package, or delete an upload.
Activating a theme reloads the page so the new package is applied before first
paint, with no flash of the old theme.

## Package format

A theme is a JSON document:

```json
{
  "schema": 1,
  "id": "my-theme",
  "name": "My Theme",
  "description": "A short description.",
  "extends": "mariner-dark",
  "tokens": {
    "background": "#101014",
    "on-surface": "#f2f2f4",
    "accent-sea-glass": "#7fd3ff"
  },
  "layout": {
    "nav": "rail",
    "density": "comfortable",
    "cards": "poster",
    "motion": "full",
    "chrome": "flat"
  }
}
```

`extends` is resolved once. A package can inherit from a built-in or another
uploaded package, and omitted values come from the parent.

### Tokens

Tokens are paint and type values. They become CSS custom properties and are the
only way to change colour. Examples: `background`, `foreground`, `card`,
`card-foreground`, `primary`, `on-primary`, `accent-sea-glass`, `border`,
`font-sans`, `radius`, and focus colour.

### Layout roles

| Role | Values | Effect |
|---|---|---|
| `nav` | `rail`, `top`, `tiles`, `bottom` | Navigation placement |
| `navSet` | `full`, `simple`, `kid` | Which destinations appear |
| `targets` | `standard`, `large` | Tap target size |
| `density` | `compact`, `comfortable`, `spacious` | Spacing scale |
| `content` | `wide`, `boxed` | Page width |
| `hero` | `cinema`, `simple`, `none` | Home hero variant |
| `cards` | `poster`, `landscape` | Card aspect |
| `motion` | `full`, `reduced` | Animation level |
| `chrome` | `glass`, `flat` | Navigation surface |
| `focus` | `subtle`, `bold` | Focus ring |
| `typeScale` | `standard`, `large` | Type size |

Layout-owned values such as spacing and focus width cannot be set as inline
tokens. This keeps a role from being pinned by a value the layout cannot
control.

## Security and validation

Theme import is admin-only. The server validates:

- Schema version and manifest size.
- Id, name, and description lengths.
- The full `extends` chain, with cycles and unknown parents rejected.
- Layout enum values.
- Token names and values, rejecting `url(`, `expression(`, `@import`,
  `javascript:`, `image-set(`, and external references.
- An optional CSS layer, scoped to the package id and limited to paint and type
  properties.

A package cannot load remote resources, run script, or override layout
geometry through a token.

## Personas

Personas are built-in packages selected by the admin:

- **Kid:** bottom navigation, bright surfaces, large targets, simple home, and
  rating text always hidden.
- **Grandparent:** simple rail, large type, high contrast, no hero, and reduced
  motion.

A user may pick another visual package, but the kid persona's hidden rating
text is enforced as policy.

## Contrast

The built-in light packages are checked against WCAG ratios:

| Package | Body text | Secondary text | Accent | Input border |
|---|---|---|---|---|
| Mariner Light | 17.06 | 7.24 | 7.58 | 4.55 |
| Kid | 16.81 | 8.83 | 7.58 | 6.88 |
| Paper | 16.71 | 6.82 | 5.02 | 3.89 |

Body, secondary, and accent text target 4.5:1. Input borders target 3:1. The
dark default measures 14.43, 10.92, and 5.29.

## Limits

- No theme marketplace.
- No per-component style editor.
- No user-uploaded images in a theme.
- The package API is versioned by `schema`; schema 1 is current.

## Related

- [Users and profiles](/features/users)
- [Configuration reference](/reference/configuration)
