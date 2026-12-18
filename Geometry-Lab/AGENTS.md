## App setup and theme

This React app uses Vinext and Tailwind CSS v4. Its [design system](#use-design-system-components) includes themed Radix primitives and shared components in `components/`. Keep the built-in theme by default. Adapt the layout and content to the user’s request.

Before building or editing UI, read this guide and [DESIGN.md](DESIGN.md) in full.

The layout follows the system color mode automatically. Only add an appearance picker when requested.

The [global stylesheet](app/globals.css) loads Tailwind, the [palette](app/palette.css) and site-wide styles.

## Adapt to user preferences

Apply requested changes at the scope the user specifies. For one instance, use props first, then `className` on the relevant part or styles scoped to the feature. Record new visual and voice defaults in [DESIGN.md](DESIGN.md) and implementation conventions in this guide.

## Retheme the site

Standard Theme is a customizable starting point. When the user requests a new theme or visual direction for the site, apply it across the design system and make it the default for future work.

- **Foundations.** Update the [palette](app/palette.css) and [global theme](app/globals.css), including semantic colors, typography, spacing, radii, borders and shadows.
- **Components.** Update [shared styles](app/radix.css) and Radix wrappers in `components/` as needed. Preserve component APIs, accessibility and interaction behavior.
- **Composition.** Adapt layouts, visual hierarchy, imagery, iconography and motion to the new direction.
- **Guidance.** Update [DESIGN.md](DESIGN.md) and `AGENTS.md` to reflect the new defaults. Replace conflicting guidance.

Check representative components, interaction states, screen sizes and color modes. A new screen built with the standard components and utilities should automatically inherit the new visual direction.

## Use design system components

When adding or editing UI, prefer the [catalog](#common-component-reference) for whole sections and individual controls. Compose existing components and simplify optional details to fit. If a required behavior is missing, use a matching primitive from `radix-ui`. Build custom UI only for the remaining behavior. Style additions with Tailwind and [theme tokens](DESIGN.md#interface-colors).

Import themed components and types from [`@/components`](components/index.ts). The Radix wrappers apply the theme and pass through props and refs. Use the standard parts, such as `Select.Root` and `Select.Trigger`, and `asChild` where supported. Preserve the default styling and focus behavior unless the user requests a change. Check source only when the reference and standard API leave a question open.

`Button`, `Input` and `Textarea` accept native element props. Date pickers and shared components have their own APIs. Use interactive controls in a `"use client"` module. The links below open source files for reference.

Buttons, inputs and selects default to 36 px. For smaller or larger controls, use `size="sm"` or `size="lg"` on Button and `data-size` on Input, SearchInput and Select.Trigger.

### Common Component Reference

| UI need | Component | Usage |
| --- | --- | --- |
| Actions and button links | [Button](components/Button.tsx) | Primary pill by default. Other variants include secondary, outline, ghost and destructive. Give `size="icon"` an accessible name. Use `asChild` with an anchor for links. |
| Copy to clipboard | [CopyButton](components/CopyButton.tsx) | Pass `value` and a descriptive `label`. Use `text` for “Copy” or `text="Copy link"` for a custom label. |
| Search | [SearchInput](components/SearchInput.tsx) | Use native input props. `<Input type="search" />` uses the same icon, clear action and focus handling. |
| Text and file input | [Input](components/Input.tsx), [Textarea](components/Textarea.tsx), [Label][radix] | Use `type="file"` for uploads. Use `Label.Root` for a standalone label. |
| Dropdown selection | [Select][radix] | `Root` takes `value` and `onValueChange`. Put Value and Icon in Trigger. Nest Portal → Content → Viewport → Item with ItemText and ItemIndicator. Give Trigger and Content the same accessible label. |
| Selection | [Checkbox][radix], [RadioGroup][radix], [Switch][radix], [Slider][radix] | Checkbox and Switch use `checked` and `onCheckedChange`. RadioGroup and Slider use `value` and `onValueChange`. Slider takes an array. |
| Segmented control | [ToggleGroup](components/internal/segmented.tsx) | `Root type="single"` with one Item per choice. Ignore an empty value when a choice is required. On Root, use `data-size="md"` (36 px) or `"sm"` (32 px) to match nearby fields. |
| Peer views | [Tabs][radix], [TabView](components/TabView.tsx) | Compose `Tabs.Root`, List, Trigger and Content. For `TabView`, pass `label` and `items` with `value`, `label` and `content`. |
| Simple tables | [Table](components/Table.tsx) | Import TableHeader, TableHead, TableBody, TableRow and TableCell from the same module. |
| Action menus, anchored content and hints | [DropdownMenu][radix], [Popover][radix], [Tooltip][radix] | Compose Root, Trigger, Portal and Content. Use Popover for anchored search results. Wrap tooltips in `Tooltip.Provider`. |
| Focused work and confirmations | [Dialog][radix], [AlertDialog][radix] | Put Overlay and Content in Portal. Include Title and Description. Use `Dialog.Close` or `AlertDialog.Cancel` and `AlertDialog.Action`. Use `asChild` when wrapping a Button. |
| Status and alerts | [Badge](components/Badge.tsx), [Alert](components/Alert.tsx) | Both accept `variant` values info, success, warning and destructive. |
| Empty states | [EmptyMessage](components/EmptyMessage.tsx) | Pass `title`, optional children and an optional `action`. |
| Loading and progress | [Skeleton](components/Skeleton.tsx), [Progress](components/Progress.tsx) | Use Skeleton for placeholders. Use `<Progress.Root value={65} />`. Optional `max` and `shape="circle"`. Omit the value for indeterminate progress. |
| People | [Avatar][radix] | Compose Root, Image and Fallback. |
| Labeled controls | [Field](components/Field.tsx) | `<Field label="Name">{props => <Input {...props} />}</Field>` supplies label and error associations. |
| Titled sections | [Panel](components/Panel.tsx) | Pass a string `title` and children. Add `actions` or `bordered` as needed. |
| Advanced tables | [DataTable](components/DataTable.tsx) | For search results, sorting or pagination, pass `label`, `rows`, `columns` and `getRowId`. `pageSize` defaults to 10. Use `searchPlaceholder` for local search, `filters` for controls, `actions` for row actions and `currentRowId` for the open record. For local `csv` or select-all with `selection`, pass the count before search as `totalRows`. For server export, use `remote.onDownload`. |
| Key–value lists | [RecordDetails](components/RecordDetails.tsx) | Pass `items` with `label`, `value` and optional `action`. Use `layout="columns"` for short fields. |
| Links to parent pages | [Breadcrumbs](components/Breadcrumbs.tsx) | Pass `parents` with `label` and `href`, plus the current page name as `current`. |
| Dates and times | [DatePicker][dates], [DateRangePicker][dates], [DateTimePicker][dates], [DateTimeRangePicker][dates] | Use `value` and `onValueChange` with an ISO string, a pair for ranges or `null`. All support `min`, `max`, `presets` and `clearable`. Use `yearMonthNavigation` for quick jumps. Timed pickers also accept `timeZone`. |

[radix]: components/internal/primitives.tsx
[dates]: components/DatePicker.tsx

Use named imports from `lucide-react` for icons. Keep decorative icons out of the accessibility tree and give icon-only actions an accessible name.

## Recommended libraries

The app includes these libraries for common tasks.

- Use **TanStack Query** (`@tanstack/react-query`) for API data in React, including server-side filters and pagination. Use React state for local interactions and drafts.
- Use **TanStack Table** through the shared [DataTable](components/DataTable.tsx) for interactive records.
- Use **Recharts** for dashboard charts. Follow the [chart design guidance](DESIGN.md#charts).
- Use **Zod** to validate inputs at server boundaries. Both `request.json()` and `response.json()` return `unknown`. Parse before reading fields, e.g. `schema.safeParse(await response.json())`. Share the schema with a form when both need the same rules.

For forms, start with `Field` and themed inputs. Consider adding **React Hook Form** for repeating fields or complex conditional steps.

## Tables

Give the main fields people compare their own columns. Group related values within a column when space is tight. Keep `DataTable`’s built-in header, rows and result count.

- Use each record’s stable, unique ID as the row `key` in `Table` and return it from `getRowId` in [DataTable](components/DataTable.tsx).
- In `DataTable`, use `value` for raw data and `cell` for display formatting.
- Filter and sort before pagination. For server-side pagination, use `remote`, pass the current page as `rows` and the full matching count as `totalRows`.
- If offering CSV export, include all matching rows across pages in the current sort order.

## Data integrity

Keep reads and writes tied to the active record and filters. Discard late responses for a previous lookup and invalidate a pending confirmation if its target changes. Store drafts by record so a refresh or a switch between records preserves the right edits.

Guard against duplicate submissions. Use optimistic updates for reversible edits when you can roll back a failure. Wait for the server to confirm consequential writes. If a batch partly succeeds, reconcile uncertain outcomes and retry only confirmed failures.

## Navigation

Use Vinext file routes and anchors for destinations. For button-style navigation use `<Button asChild><a href="/projects">Projects</a></Button>`. Put shareable filters and record IDs in the URL. Keep sensitive inputs out of it. Support direct visits, refresh and browser Back.

## Accessibility

Target WCAG 2.2 AA. Label controls, associate errors with fields and give informative images text alternatives. Preserve each component’s keyboard behavior and announcements. Mark custom regions with `aria-busy` while they update. Announce the outcome once. Check keyboard completion, visible focus, contrast and reduced motion.

Use `Dialog.Trigger` for the opener. Without a trigger, restore focus in `Dialog.Content`’s `onCloseAutoFocus`. If the opener is gone, focus the next logical control.

## Build and verification

For a standalone type check, use `npm run typecheck`. The production build includes this check.

Before finishing, review your code changes against this guide and [DESIGN.md](DESIGN.md).
