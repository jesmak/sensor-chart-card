# Sensor chart card

Home Assistant dashboard card that draws any sensors as lines over time, with limits that can colour the line, and lists
of values from attributes, past now as well.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
  <img
    src="https://raw.githubusercontent.com/jesmak/sensor-chart-card/main/docs/images/air-quality-light.png#gh-light-mode-only"
    width="400"
    alt="PM10 over a month, each day's highest hour coloured by the limit it reached, the daily mean as a faint line behind it"
  />
  <img
    src="https://raw.githubusercontent.com/jesmak/sensor-chart-card/main/docs/images/air-quality-dark.png#gh-dark-mode-only"
    width="400"
    alt="PM10 over a month, each day's highest hour coloured by the limit it reached, the daily mean as a faint line behind it"
  />
  <img
    src="https://raw.githubusercontent.com/jesmak/sensor-chart-card/main/docs/images/sea-level-light.png#gh-light-mode-only"
    width="400"
    alt="A sea level measured over two days and its forecast for the next two, dashed, with the forecast's peak under the title"
  />
  <img
    src="https://raw.githubusercontent.com/jesmak/sensor-chart-card/main/docs/images/sea-level-dark.png#gh-dark-mode-only"
    width="400"
    alt="A sea level measured over two days and its forecast for the next two, dashed, with the forecast's peak under the title"
  />
</p>

## What is it?

A chart card for anything Home Assistant records as a number, such as a temperature, air quality, a water level or
network traffic. It draws one sensor or several in the same plot, names the limits that matter for them, and can also
draw a list of values from an attribute, such as a forecast that goes on past now.

The scale follows the values, so a small change is as easy to see as a large one. The card picks how precise its data
is by the time it shows, and a chart of three months stays as light to draw as one of three hours.

It reads only Home Assistant's own data, which is the sensors' states and attributes and the recorder's history and
statistics.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/sensor-chart-card`
2. Open Sensor chart card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/sensor-chart-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/sensor-chart-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except `chart_height`, which is set in YAML.

| Name                | Type    | Description                                                                                           | Default               |
| ------------------- | ------- | ----------------------------------------------------------------------------------------------------- | --------------------- |
| `type`              | string  | `custom:sensor-chart-card`                                                                            | required              |
| `entities`          | list    | The lines, see [below](#lines)                                                                        | required              |
| `layout`            | string  | How the values and the limits are shown, `zones`, `values` or `names`                                 | `zones`               |
| `title`             | string  | The title. A space, or an empty one (`""`) in YAML, hides it                                          | The sensor's name     |
| `icon`              | string  | The icon before the title. An empty one (`""`) is no icon                                             | `mdi:chart-line`      |
| `icon_color`        | boolean | Colours the icon by the limit the value is over, when `color_by_limits` colours a chart of one sensor | `true`                |
| `hours_to_show`     | number  | How many hours of the past are shown                                                                  | `24`                  |
| `period`            | string  | How precise the data is, `auto`, `raw`, `5minute`, `hour` or `day`, see [Data](#data)                 | `auto`                |
| `unit`              | string  | The unit shown with the values. The default is that of the first line with no `factor`                | The sensor's own unit |
| `decimals`          | number  | How many decimals the values have, from 0 to 6                                                        | Chosen by the scale   |
| `limits`            | list    | Limits for the values, see [below](#limits)                                                           |                       |
| `color_by_limits`   | boolean | Colours the line by the limit each of its values is over                                              | `false`               |
| `base_name`         | string  | What values under the lowest limit are called                                                         |                       |
| `base_color`        | string  | The colour of values under the lowest limit                                                           | Green                 |
| `soft_min`          | number  | The scale starts here at the latest, and lower when the values need it                                |                       |
| `soft_max`          | number  | The scale reaches at least this, and higher when the values need it                                   |                       |
| `hard_min`          | number  | The scale never goes below this, and the line is cut there                                            |                       |
| `hard_max`          | number  | The scale never goes above this, and the line is cut there                                            |                       |
| `now_line`          | boolean | Draws a line at now, when a line goes on past it                                                      | `true`                |
| `future_background` | boolean | Gives the time after now a background of its own, when a line goes on past now                        | `true`                |
| `chart_rows`        | number  | The chart's height in a sections view's rows, `0.5`, `1`, `2` or `3`                                  | `2`                   |
| `chart_height`      | number  | The chart's height in pixels instead, see [Sizes](#sizes)                                             |                       |
| `tap_action`        | action  | What a tap on a sensor's value or name does                                                           | `more-info`           |
| `hold_action`       | action  | What holding it does                                                                                  | `none`                |
| `double_tap_action` | action  | What a double tap on it does                                                                          | `none`                |

### Lines

| Name        | Type    | Description                                                                                                                 | Default                    |
| ----------- | ------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `entity`    | string  | The sensor                                                                                                                  | required                   |
| `name`      | string  | The line's name                                                                                                             | The entity's name          |
| `color`     | string  | The line's colour, one of Home Assistant's colour names or any CSS colour                                                   | The next of the card's own |
| `factor`    | number  | What the values are multiplied by, such as `0.1` for millimetres shown as centimetres                                       | `1`                        |
| `statistic` | string  | Which of a period's values is drawn when the data comes from the statistics, `mean`, `min` or `max`                         | `mean`                     |
| `faint`     | boolean | Draws the line thinner and paler, as a background to the others                                                             | `false`                    |
| `dashed`    | boolean | Draws the line dashed                                                                                                       | `false`                    |
| `attribute` | string  | An attribute with a list of times and values, drawn instead of the sensor's history, see [below](#a-line-from-an-attribute) |                            |

The same sensor can be on several lines, such as its daily highest values and a fainter line of the means.

### A line from an attribute

With `attribute` the line is drawn from a list of times and values in an attribute of its entity, which many
integrations have for a forecast. The list's form is under [Data](#data). Such a line also has the options below.

| Name          | Type   | Description                                                                 | Default                               |
| ------------- | ------ | --------------------------------------------------------------------------- | ------------------------------------- |
| `value`       | string | Which number is drawn when the list's items have several                    | `value`, or the first number there is |
| `hours_back`  | number | How many hours back from now the list is drawn                              | As far as the chart goes              |
| `hours_ahead` | number | How many hours past now the list is drawn, which the chart then reaches too | As far as the chart goes              |

The chart goes past now only when a line has `hours_ahead`. When the chart also has a line of a sensor's history, the
card's title and legend keep to the values of those sensors. Without one they show the list's value now, or the entity's
state when the list has nothing for now, such as a forecast that starts from the next hour.

### Limits

A limit starts at its value and goes on to the next one.

| Name    | Type   | Description                                                                | Default                       |
| ------- | ------ | -------------------------------------------------------------------------- | ----------------------------- |
| `value` | number | Where the limit starts                                                     | required                      |
| `name`  | string | What values over it are called                                             |                               |
| `color` | string | The limit's colour, one of Home Assistant's colour names or any CSS colour | Yellow, orange, red or purple |

## What it shows

- **The title**, with the sensor's value now beside it when the card shows only one sensor
- **The lines**, broken where the sensor had no value
- **The limits** that are within the scale. When none is, the nearest one is named at the edge of the chart it is beyond
- **The time after now**, when a line goes on past it. In a chart of one measured sensor, the highest value still ahead is
  then under the title, with its time and the name of its line. The `values` layout and a chart of half a row leave it
  out

Pointing at the chart, or tapping it on a touch screen, shows the time and every line's value there. With the keyboard,
the arrow keys go from point to point, and Home and End to the first and the last. A value beyond a hard minimum or
maximum is shown as it was, although the line is cut.

When Home Assistant doesn't have some of the sensors, the header has an info button with their entity IDs, and a line
without a name of its own is called "Entity not found". With none of them there, the card has only its icon, its title and
a message with the same button.

Numbers and times follow the number format, the time format and the time zone in your Home Assistant profile. A chart of
daily values is always in Home Assistant's own time zone, as its statistics are of that zone's days.

### Layouts

- **`zones`** draws the limits as bands of colour behind the lines, each with a thin line, its name and its number at its
  lower edge. The scale's numbers show too, where a limit isn't in the way. The lines' names and values are inside the
  chart.
- **`values`** has each sensor's name and value in a row over the chart, and the limits as dashed lines. On a card too
  narrow for all of them the last values are left out, and pointing at the chart still shows every one.
- **`names`** has a column at the chart's right with the name and value of every line and limit, level with it where
  there is room.

### Sizes

In a sections view the card takes two rows more than its chart, so four by default, and the layout tab can't change it.
It fits from 9 of a section's 12 columns up. In the `values` layout four or more values need all 12.

With `chart_rows: 0.5` the card is two rows high. The times are then inside the chart, and the line under the title is
left out. The `values` layout needs a chart of one row at the least.

`chart_height` sets the chart's height in pixels, for a wall panel for instance. In a sections view the card still ends
on a whole row.

## Examples

### One temperature

```yaml
type: custom:sensor-chart-card
entities:
  - entity: sensor.living_room_temperature
```

### Air quality over a month

Each day's highest hour coloured by the limits, with the day's mean as a faint line behind it.

```yaml
type: custom:sensor-chart-card
title: PM10
hours_to_show: 720
color_by_limits: true
base_name: Good
limits:
  - value: 20
    name: Satisfactory
  - value: 50
    name: Fair
  - value: 100
    name: Poor
entities:
  - entity: sensor.market_square_pm10
    name: Highest hour
    statistic: max
  - entity: sensor.market_square_pm10
    name: Mean
    faint: true
```

### A water level with its forecast

A level measured in millimetres and forecast in centimetres.

```yaml
type: custom:sensor-chart-card
title: Sea level
hours_to_show: 48
unit: cm
limits:
  - value: 130
    name: High
entities:
  - entity: sensor.harbour_sea_level
    name: Measured
    factor: 0.1
    color: blue
  - entity: sensor.harbour_sea_level_forecast
    name: Forecast
    attribute: forecast
    hours_back: 3
    hours_ahead: 48
    color: blue
    dashed: true
```

### The snow depth and its normal

With [FMI Open Data](https://github.com/jesmak/fmi), whose sensors of normals have the list in the attribute `normal`.

```yaml
type: custom:sensor-chart-card
title: Snow depth
hours_to_show: 720
entities:
  - entity: sensor.market_square_snow_depth
    name: Measured
  - entity: sensor.market_square_snow_depth_normal
    name: Normal
    attribute: normal
    dashed: true
```

### Network traffic

The hard maximum keeps a false reading from flattening everything else.

```yaml
type: custom:sensor-chart-card
title: Network traffic
layout: values
hard_max: 1000
entities:
  - entity: sensor.router_download
    name: Down
  - entity: sensor.router_upload
    name: Up
```

## Data

With `period` as `auto`, the time shown decides where the values come from:

| Time shown    | Data                                       |
| ------------- | ------------------------------------------ |
| Up to 6 hours | Every reading, from the recorder's history |
| Up to 2 days  | 5-minute statistics                        |
| Up to 14 days | Hourly statistics                          |
| Longer        | Daily statistics                           |

Home Assistant keeps statistics for sensors that have a `state_class`. A sensor without them is drawn from its history,
which reaches only as far back as the recorder keeps it, 10 days by default.

The data is fetched again every 5 minutes, and daily statistics every 30 minutes.

**An attribute** that is drawn holds a list. Each item is either an object with a time in `time`, `datetime`, `start` or
`timestamp` and a number under any name, or a pair of a time and a number. A time is a date and time as text, or a Unix
timestamp. The points can be days apart. Weather entities have no such attribute, so their forecasts can't be drawn.

```yaml
forecast:
  - time: "2026-06-01T12:00:00+03:00"
    value: 24.5
  - time: "2026-06-01T13:00:00+03:00"
    value: 25.1
```

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code. To add a
language, copy `en.json`, translate its texts and open a pull request. A file may name a region, such as `pt-br.json`.
It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`), and then to English.

| Language | State      |
| -------- | ---------- |
| English  | Up to date |
| Finnish  | Up to date |

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/sensor-chart-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                       | What it contains                                                          |
| -------------------------- | ------------------------------------------------------------------------- |
| `src/sensor-chart-card.ts` | The card itself                                                           |
| `src/editor.ts`            | The visual editor                                                         |
| `src/data.ts`              | History, statistics and attributes' lists as points                       |
| `src/scale.ts`             | The scale, the limits, the times under the chart and the widths of values |
| `src/format.ts`            | Numbers in the user's number format                                       |
| `src/time.ts`              | Days, months and clock times in a time zone                               |
| `src/actions.ts`           | Tap, hold and double tap                                                  |
| `src/look.ts`              | Parts of the look shared with the author's other cards                    |
| `src/editor-parts.ts`      | Parts of the editor shared with the author's other cards                  |
| `src/localize/languages/`  | The card's texts, one JSON file per language                              |
| `tests/`                   | Tests, run with vitest                                                    |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/sensor-chart-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/sensor-chart-card?style=for-the-badge
[releases]: https://github.com/jesmak/sensor-chart-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/sensor-chart-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=sensor-chart-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/sensor-chart-card.svg?style=for-the-badge
