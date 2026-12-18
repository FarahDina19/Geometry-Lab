This guide defines the visual style, interaction patterns and voice of Standard Theme. Use the brief to identify who the site is for and what they need to do. Let that task guide the layout, wording and choice of components.

## Use the theme and design system

The configured Radix Primitives components already use the theme’s design tokens. For the layout around them, use the theme’s [Tailwind utilities][utilities], such as `bg-surface` for a page background and `heading-lg` for a tool title. In custom CSS, use the corresponding [semantic token][tokens], such as `var(--color-surface)` for that same background.

The theme supports light and dark modes. Design new and updated UI for both, using semantic colors that adapt to the active mode.

## Dos and don’ts

Use component props for appearance and Tailwind CSS v4 for the surrounding layout. Scope custom CSS to the elements you create.

Follow these defaults unless the user [requests a change](AGENTS.md#adapt-to-user-preferences).

| Do | Don’t |
| --- | --- |
| Use the [component catalog](AGENTS.md#use-design-system-components) for whole sections and individual controls. | Use a native control or recreate a pattern with custom markup when a design system component supports the behavior. |
| Use the default pill shape for labeled actions and search fields. Use the theme’s `rounded-*` utilities on custom elements. | Redefine the theme’s `--radius-*` values or override a component’s built-in border radius. |
| Inherit the configured system font. Use named type styles such as `heading-lg` and `text-sm`. | Load another UI font or override `font-family`. |
| Choose [interface colors](#interface-colors) from the theme. Prefer semantic tokens. | Hard-code UI colors or override palette or semantic tokens in page styles. |
| Start with a neutral interface. Choose blue (`info`) when an accent helps. | Use purple (`discovery`) as a general accent. |

## Voice

Match the tone to the subject. In a tool, use the words people use for their work and give each action a plain name.

## Interface colors

Use only theme color tokens in JSX and custom CSS. Prefer [semantic tokens][tokens] for interface roles. They adapt to the color mode set by `data-theme` on `html`. Use the [numbered palette][palette] only when no semantic token fits, such as for a chart series. Keep hex colors and decorative gradients out of the UI.

Keep the page and its outer containers on `bg-surface`, which is white in light mode. Let sections inherit that surface. A secondary fill can distinguish a small group within a section, such as the fields in a confirmation. Preserve the color mode unless the brief asks for a change.

| Where the color appears | Tailwind utility |
| --- | --- |
| Page and main work area | `bg-surface` |
| A group that needs a quiet fill | `bg-surface-secondary` |
| A row under the pointer | `bg-surface-tertiary` |
| A floating surface, such as a popover | `bg-surface-elevated` |
| Body text | `text-default` |
| Titles, names and key values | `text-emphasis` |
| Labels, metadata and supporting text | `text-secondary` |
| Placeholder text | `text-tertiary` |
| A blue informational highlight | `bg-info-soft` with `text-info-soft` |
| A visible panel boundary | `border border-default` |
| A divider between regions | `border-t border-subtle` |
| Dividers between stacked rows | `divide-y divide-subtle` on the parent |

Use these utilities directly in JSX. In a CSS module, use the corresponding variable. For example, `text-default` uses `var(--color-text)` and `border-subtle` uses `var(--color-border-subtle)`. For another role, find the class in the [Tailwind utilities][utilities] and its values in the [semantic tokens][tokens].

Name the state in words and reinforce it with a supported status variant such as `info`, `success`, `warning` or `destructive`.

## Artwork

In a tool, lead with the task. Include imagery when it helps someone do the work, such as a preview of the site they’re inspecting. On an editorial or event page, a photograph or illustration can introduce the subject. Use ImageGen as needed.

- **Product shots.** Use an actual screenshot to show what a product does. Frame the relevant interaction so its controls and labels are readable at the intended display size.

## Layout

Align the header, main content and footer to the same width. For tools, start with `mx-auto w-full max-w-6xl px-4 md:px-6`. Widen the layout when the work needs it. For pages with several regions, align them to 12 columns on desktop, 6 on tablet and 4 on phones (`grid grid-cols-4 md:grid-cols-6 lg:grid-cols-12`). Let the content determine how many columns each region spans.

Group related information with a heading and space. Use a visible panel boundary when it helps someone read the group as a unit. Give peer sections equal weight, align their contents at the top left and keep controls close to what they affect. On a narrow screen, move secondary details and actions below a long name so the record stays recognizable. Tighten gaps before shrinking text or touch targets.

## Typography

Use a limited range of sizes and weights. Let placement and spacing establish hierarchy where they can. Left-align functional text and longer passages. Reserve centered type for a short expressive headline of up to four lines.

For Site UI, inherit the configured system font. Choose the HTML heading level by document structure and the kit style by visual role. Use `heading-lg` for the tool title on every screen, including the opening view. Keep each named style’s size, weight, tracking and line height together. Let titles wrap and keep component labels at their built-in styles.

| Role | Type style |
| --- | --- |
| Tool title or standalone metric | `heading-lg` (24 px) |
| Section title | `heading-md` (20 px) |
| Subsection title | `heading-sm` (18 px) |
| Introduction | `text-lg` |
| Reading text | `text-base` |
| Compact interface text | `text-sm` |

Use `font-medium` or `font-semibold` for emphasis and `font-mono` for a literal identifier or command. Use `tabular-nums` where people compare numbers down a column. See the [type styles](app/globals.css).

## Controls

**Buttons and links.** Text-labeled buttons use the default pill shape. Use a solid primary button for the main action, secondary, outline or ghost variants for supporting actions, and destructive for a destructive action. Choose an icon size for icon-only buttons.

**Fields and filters.** Use the default pill search field and segmented controls. Keep tab and segment labels at the same weight when selected so nearby labels stay in place. Keep other fields at their default shape. Search fields include an icon and clear action. Use the same size for controls in a toolbar. See the [control styles](app/radix.css).

**Dates.** Use the themed pickers for dates, times and ranges. Keep a range together in one control. Show the time zone when it matters.

**Hover and focus.** Preserve each control’s built-in styles, including its padding, typography and icon size. On keyboard focus, a button shows a ring and an input emphasizes its border. For a control you build yourself, apply `focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2` directly to the focusable element.

## Workflows

Open on the task the person came to do. Keep the active record and its status visible as they work.

Keep the person’s place as they move between a list and a record. On return, restore the filters, scroll position and focus. If they change the lookup, clear actions tied to the previous result.

## Feedback and states

- **Loading.** On first load, match the expected layout with `Skeleton`. During refresh, keep results visible while they still match the request.
- **Progress.** Use the progress indicator for measured progress. Give pending actions a loading label and disable them until the operation completes.
- **Empty results.** Use `EmptyMessage` to explain what’s empty and suggest a useful next step.
- **Errors.** Preserve the person’s input and put the recovery action beside the error.
- **Outcomes.** Show the result where the change happened. Add a brief notice if it’s easy to miss. For batches, show each item’s outcome.

## Tables

Lead with the column people use to identify a record. Give it room, align headings with values and right-align comparable numbers. Put filters beside their results and make clear which records a count, selection or export covers.

Let `Table` and `DataTable` handle their own headers, dividers and row states. In `DataTable`, choose which secondary columns can collapse on a narrow screen so the record name and actions stay visible. [Tables](AGENTS.md#tables)

## Charts

Choose the form that makes the data easiest to read.

Start with one color family from the theme’s [numbered palette][palette]. Use multiple hues for more than five categories or when they help distinguish series. For sequential data, progress from light to dark. Give categories contrasting colors and keep each category’s color consistent across charts.

Left-align titles and legends with their plots. State the units, period and scope. Keep lines distinct where they cross.

[tokens]: app/globals.css
[palette]: app/palette.css
[utilities]: app/globals.css

## Interactive geometry simulations

The 3D playground uses colorful faces, as requested, with blue, orange, green, pink, purple and yellow palette tokens. Preserve the neutral Standard Theme around the viewport. Use real 3D projection with touch rotation, pinch zoom, and equivalent keyboard and slider controls. Keep animations paused by default and provide a pause action. Colored mesh patches on curved surfaces are visualization aids, not mathematical faces.

Flat nets use the same dimensions and face colors as the 3D solid. Label pieces with letters linked to touch and keyboard controls, show fold lines for polyhedra, and derive surface area by adding the pieces. Cone nets use a sector with slant-height radius and arc length equal to the base circumference. Explain that spheres have no exact flat net. Worked examples update with the selected dimensions and round only their displayed values.
