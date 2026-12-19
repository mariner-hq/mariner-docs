# Themes and appearance

Hearth uses nine built-in palettes. Changing colours keeps the same controls
and layout. Choose a palette in your profile or follow the server default.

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
| Kid | Bright cream and orange |
| Vaporwave | Saturated neon on a dark grid |

## Choosing a theme

Open your profile page and pick a package, then choose **Apply theme**. The
choice is stored on your profile and applies on every device.

Choosing **System default** follows the admin's active theme. The resolution
order is:

1. The profile's chosen theme.
2. The Kid preset for a `kid` profile.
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
  }
}
```

`extends` inherits colours from another theme. Omitted values come from the parent.

### Tokens

Use the colour names in the [palette contract](https://github.com/mariner-hq/mariner/blob/v0.4.0/themes/contract.json).

### Layout roles

Keep layout properties out of uploaded palettes. Navigation, typography and
motion settings are independent of colour selection.

## Security and validation

Only administrators can import packages. Mariner checks the schema, size,
parent chain, token names and values. Use data only, without scripts or remote assets.

## Personas

Kid profiles hide rating text even when the viewer changes the colour palette.
The grandparent persona uses the standard palette policy.

## Contrast

Choose High Contrast to make controls easier to distinguish. When creating a
palette, check text and controls against both page and card backgrounds.

## Limits

- No theme marketplace.
- No per-component style editor.
- No user-uploaded images in a theme.
- The package API is versioned by `schema`; schema 1 is current.

## Related

- [Users and profiles](./users.md)
- [Configuration reference](../reference/configuration.md)
