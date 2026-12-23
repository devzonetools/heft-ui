# Heft UI

Free 3D components for React, made with plain CSS. Buttons sink, dials turn, stars rise and dice roll.

[Try all 32 live](https://devzone.tools/ui)

![Sixteen Heft UI components: button, rocker switch, dial, star rating, text field, select, tabs, accordion, pagination, gauge, bar chart, stacked blocks, flip counter, avatar, dice and coin](docs/heft-ui.png)

## Install

In a project that uses [shadcn](https://ui.shadcn.com), run this with the install name of the component you want:

```bash
npx shadcn@latest add https://devzone.tools/r/heft-button.json
```

It adds the component and one shared style file to `components/heft`. The code is yours to change.

Without shadcn, copy the component's `.tsx` file and `heft.css` from [`registry/heft`](registry/heft) into the same folder.

You need React 18 or 19. There is no 3D engine and no other package to install.

## Use

```tsx
import { HeftDial } from "@/components/heft/heft-dial";

<HeftDial label="Volume" defaultValue={7} onValueChange={setVolume} />
```

Every component page lists its options and lets you copy the code for the settings you pick.

## Components

### Controls

| Component | What it does | Install name |
|---|---|---|
| [Button](https://devzone.tools/ui/button) | Sinks when you press it. Can stay down for on and off. | `heft-button` |
| [Rocker switch](https://devzone.tools/ui/rocker-switch) | Tips over its centre, so on and off differ in shape as well as colour. | `heft-switch` |
| [Dial](https://devzone.tools/ui/dial) | Turn it with a finger, the mouse or the arrow keys. | `heft-dial` |
| [Slider](https://devzone.tools/ui/slider) | A solid grip in a sunken track. A standard browser slider underneath. | `heft-slider` |
| [Key group](https://devzone.tools/ui/key-group) | One choice from a few. The chosen key stays down, like an old radio. | `heft-keys` |
| [Stepper](https://devzone.tools/ui/stepper) | Two keys and a number. Type it in or press up and down. | `heft-stepper` |

### Form fields

| Component | What it does | Install name |
|---|---|---|
| [Checkbox](https://devzone.tools/ui/checkbox) | The tile presses in and the tick rises out of it. | `heft-checkbox` |
| [Radio group](https://devzone.tools/ui/radio-group) | Pushing one peg down lifts the others back up. | `heft-radio` |
| [Text field](https://devzone.tools/ui/text-field) | A slot cut into a solid plate. Its edge lights up while you type. | `heft-field` |
| [Select](https://devzone.tools/ui/select) | A thick menu key. It opens the list your phone or computer already has. | `heft-select` |
| [Text area](https://devzone.tools/ui/text-area) | A deep slot for longer text. It can count the letters for you. | `heft-textarea` |
| [Star rating](https://devzone.tools/ui/star-rating) | Stars rise out of their slots, up to the one you pick. | `heft-rating` |

### Layout

| Component | What it does | Install name |
|---|---|---|
| [Tabs](https://devzone.tools/ui/tabs) | Folder tabs. The one you choose stands in front of the rest. | `heft-tabs` |
| [Accordion](https://devzone.tools/ui/accordion) | Solid slabs that open one by one to show what is inside. | `heft-accordion` |
| [Dialog](https://devzone.tools/ui/dialog) | A thick panel that drops in front of the page and waits for an answer. | `heft-dialog` |
| [Tooltip](https://devzone.tools/ui/tooltip) | A small tag that pops up next to a button to explain it. | `heft-tooltip` |
| [Pagination](https://devzone.tools/ui/pagination) | Keys for each page. The page you are on stays pressed. | `heft-pagination` |
| [Steps](https://devzone.tools/ui/steps) | Pegs on a track that show how far along you are. | `heft-steps` |

### Status and labels

| Component | What it does | Install name |
|---|---|---|
| [Badge](https://devzone.tools/ui/badge) | A small raised label or count. It hops when the number changes. | `heft-badge` |
| [Loader](https://devzone.tools/ui/loader) | Three blocks that hop in turn while people wait. | `heft-loader` |
| [Notice](https://devzone.tools/ui/notice) | A solid message for good news, a warning or something to fix. | `heft-notice` |
| [Gauge](https://devzone.tools/ui/gauge) | A needle that swings to the value, like a dashboard in a car. | `heft-gauge` |
| [Avatar](https://devzone.tools/ui/avatar) | A raised token with a picture or initials, and a light for who is online. | `heft-avatar` |
| [Keyboard key](https://devzone.tools/ui/keycap) | Shows a shortcut. The caps go down when you press the real keys. | `heft-keycap` |

### Charts and counters

| Component | What it does | Install name |
|---|---|---|
| [Bar chart](https://devzone.tools/ui/bar-chart) | Drag sideways to look around it. Pick a bar to highlight it. | `heft-bar-chart` |
| [Stacked blocks](https://devzone.tools/ui/stacked-blocks) | Parts of one total as a tower. Pick a part and it slides out. | `heft-stack` |
| [Flip counter](https://devzone.tools/ui/flip-counter) | Numbers on flaps that fall over, like an old station board. | `heft-counter` |
| [Progress tube](https://devzone.tools/ui/progress-tube) | A glass tube that fills as the work gets done. | `heft-progress` |

### Cards and games

| Component | What it does | Install name |
|---|---|---|
| [Tilt card](https://devzone.tools/ui/tilt-card) | Leans towards your pointer, and its edge and shadow follow. | `heft-tilt-card` |
| [Flip card](https://devzone.tools/ui/flip-card) | Turns over to show its other side. Made for questions and answers. | `heft-flip-card` |
| [Dice](https://devzone.tools/ui/dice) | Press the dice to roll them. The light moves across the faces. | `heft-dice` |
| [Coin](https://devzone.tools/ui/coin) | Press it to flip. It spins, lands and tells your code the side. | `heft-coin` |

## Change the look

There are three finishes: `plastic`, `metal` and `clay`. Set one on a component, or on any parent:

```tsx
<div data-heft-finish="clay">
  <HeftButton>Save</HeftButton>
  <HeftButton accent="#4fce8a">Send</HeftButton>
</div>
```

You can also set these CSS variables on any parent element:

| Variable | What it changes |
|---|---|
| `--heft-accent` | Main colour |
| `--heft-on-accent` | Text on the main colour |
| `--heft-face` | Body colour |
| `--heft-shadow` | Shadow on the page |
| `--heft-radius` | Corner size |
| `--heft-focus` | Keyboard focus ring |

## Accessibility

The controls work by mouse, touch and keyboard, and have names for screen readers. Movement stops for people who turn on reduced motion.

## Browsers

We test in Chrome. The components use standard CSS, so current versions of Edge, Safari and Firefox should work too, but we have not checked every component there yet. If something looks wrong, please [open an issue](https://github.com/devzonetools/heft-ui/issues) and name your browser.

## License

[MIT](LICENSE). Free for personal and commercial work.

Made by [DevZone Tools](https://devzone.tools).
