## Recovery Coach UI — conventions

This is a **React Native (Expo) design system**, compiled to the browser via
`react-native-web`. Every component and prop name below is real and exported
on `window.RecoveryCoachUI`.

### Wrapping and setup

Every composition must be wrapped in `DesignSystemProvider` — it supplies
theme (colors/typography/spacing), safe-area context, and a themed screen
background. Without it, components throw ("useTheme must be used within
ThemeProvider") or render with no background:

```jsx
<DesignSystemProvider>
  <ScreenScroll>
    <Text variant="h1">Hoy</Text>
    <RecoveryIndexCard score={score} />
  </ScreenScroll>
</DesignSystemProvider>
```

### Styling idiom — no CSS classes, style via theme-aware components

There is no utility-class vocabulary (`bg-*`, `text-*`) and no raw
`className` prop. Every component is pre-styled from the shared theme
scale — compose with the components and their typed props, never with
inline CSS:

- **Spacing** (`theme.spacing`, used internally, exposed via `Stack`/`Row`
  `gap` props): `xs`(4) `sm`(8) `md`(12) `lg`(16) `xl`(20) `2xl`(24) `3xl`(32)
  `4xl`(48).
- **Radius**: `sm`(8) `md`(12) `lg`(16) `xl`(24) `pill`(999).
- **Typography** (`Text`/`Num` `variant` prop): `index` `display` `h1` `h2`
  `h3` `bodyLg` `body` `label` `meta` `micro`. `Text` also takes `muted`
  (boolean) for secondary copy.
- **Layout primitives**: `Stack` (vertical, `gap="md"|"lg"|"2xl"`), `Row`
  (horizontal, `gap="sm"|"md"`), `ScreenScroll` (full-screen scroll shell
  with safe-area handling — use this as the outermost element of any screen
  composition, not a bare scroll view).
- **Color** is never passed as a raw hex to layout — components read it from
  theme internally (`primary` = brand teal, `secondary` = magenta,
  `tertiary` = yellow-green, `bandGreen`/`bandYellow`/`bandRed` for recovery
  status). `Button` takes `variant="primary"|"secondary"|"ghost"`; `BandPill`
  takes `band="green"|"yellow"|"red"`.

### Where the truth lives

This is a CSS-in-JS system (react-native-web `StyleSheet`) — there is no
shipped token stylesheet or `var(--*)` custom properties to read; the scale
above is baked into each component's compiled styles. Per-component
`.prompt.md` and `.d.ts` (the real `<Name>Props`) are the source of truth
for what each component accepts.

### Composition example (real props, real component)

```jsx
<DesignSystemProvider>
  <Card>
    <Text variant="label" muted>SUEÑO</Text>
    <Num variant="index">78</Num>
    <BandPill band="green" label="Buena recuperación" />
    <Text style={{ marginTop: 8 }}>Puedes entrenar con intensidad normal hoy.</Text>
  </Card>
</DesignSystemProvider>
```

Forms compose from `TextField`, `Slider`, `SegmentedControl`, and `Button`
(see `SleepLogForm`, `WorkoutLogForm`, `NutritionCheckin`, `CheckinScales`
for the real patterns — sliders use a 1..N dot scale, not a drag handle).
