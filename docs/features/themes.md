# Themes and appearance

Mariner includes nine colour palettes. Switching palettes changes the colours
of the interface and logo. Your navigation, artwork, text size, controls and
content stay in place. Use **Easy Reading** separately for larger text.

## Built-in themes

| Theme | Character |
|---|---|
| Mariner Dark | Near-black surfaces and sea glass |
| Mariner Light | Light surfaces and deep teal |
| Midnight Cinema | Deep navy and warm gold |
| Paper | Cream paper and dark ink |
| Forest | Deep green with emerald accents |
| Turtle | Warm sepia |
| High Contrast | Bright text on black |
| Kid | Cream, orange and teal |
| Vaporwave | Neon pink and cyan on violet |

## Choosing a theme

Open your profile page and pick a package, then choose **Apply theme**. The
choice is stored on your profile and applies on every device.

Choosing **System default** follows the admin's active theme. The resolution
order is:

1. The profile's chosen theme.
2. The Kid palette for kid profiles.
3. The server-wide active theme.

A deleted or unknown theme falls back to the next step instead of failing.

Admins manage the catalogue under **Admin → Appearance**: preview a package,
activate it as the system default, import a package, or delete an upload.
Activating a theme reloads the page so the new package is applied before first
paint, with no flash of the old theme.

## Package format

Admins can import a JSON palette. For example:

```json
{
  "schema": 1,
  "id": "lagoon",
  "name": "Lagoon",
  "extends": "mariner-dark",
  "tokens": {
    "accent-sea-glass": "#75e3d5",
    "on-primary": "#102624"
  }
}
```

Use the colour keys in `themes/contract.json` under `paletteTokens`.
The server checks the schema, size, names, references and inheritance chain.
Layout, capabilities, font overrides and custom CSS are rejected. To update
an older package, keep its metadata and colour tokens only.

Kid profiles retain their restricted navigation and hidden ratings with any
palette. Selecting the Kid palette on a standard profile only changes colours.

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
