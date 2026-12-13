# Informatiktheater

Blocks for the Hiwonder Startbit V2 micro:bit expansion board, built for the Informatiktheater (computer science theatre). They control

* NeoPixel strips and LED matrices (colors, rainbow, text, icons, pixel pictures),
* DC motors and servos on the board,
* scenes that structure a show (start, run and end of each scene, also across several micro:bits),
* push-buttons and step mats, an ultrasonic sensor and a rotary encoder.

The blocks are based on the [Hiwonder StartbitV2 extension](https://github.com/Hiwonder/StartbitV2).
More about the board: [Hiwonder micro:bit expansion board](https://ozrobotics.com/shop/expansion-board-for-microbit-robot-diy/) and the [Hiwonder wiki](https://wiki.hiwonder.com/projects/AiHand/en/latest/docs/2.Introduction_to_microbitand_Expansion_Board.html).

Block texts are in English. German translations are included and shown when the editor language is German.

## Use as an extension

This repository can be added as an **extension** in MakeCode.

* open [https://makecode.microbit.org/](https://makecode.microbit.org/)
* click on **New Project**
* click on **Extensions** under the gearwheel menu
* paste the address of this repository, **https://github.com/ACCOUNT/informatiktheater** (replace ACCOUNT with the GitHub account that owns it), into the search box and import

## Informatiktheater: battery, motors and servos

The board talks to the micro:bit over the serial connection on P12 and P8. The connection is opened the first time a board block is used. The board itself is only available on real hardware; the simulator just accepts the messages.

```typescript
// Move the servo on connector S1 to 90 degrees within 300 milliseconds.
informatiktheater.setServo(informatiktheater.ServoChannel.S1, 90, 300)

// Run motor 1 forward at half speed for one second, then stop both motors.
informatiktheater.runMotor(informatiktheater.MotorSelection.Motor1, informatiktheater.MotorDirection.Forward, 50)
basic.pause(1000)
informatiktheater.stopMotor(informatiktheater.MotorSelection.Both)
```

```typescript
// Beep while the battery voltage is below 6800 millivolts.
informatiktheater.warnOnLowBattery(6800)

// Show the battery voltage in millivolts (0 until the board has reported it).
basic.showNumber(informatiktheater.batteryVoltage())
```

## Scenes

A show is made of numbered scenes. Each scene has blocks for its start, for the time while it runs and for its end. At every change the motors are stopped and the strips and matrices are turned off (automatic cleanup, can be switched off). After the last scene the show stops.

```typescript
informatiktheaterScenes.onSceneStart(1, function () {
    strip.showColor(informatiktheaterStrip.namedColor(informatiktheaterStrip.NamedColor.Blue))
})
informatiktheaterScenes.whileSceneRuns(2, function () {
    strip.rotate(1)
    strip.show()
    basic.pause(50)
})
informatiktheaterScenes.onSceneEnd(2, function () {
    // runs once when scene 2 is left
})
informatiktheaterSensors.onButtonPressed(informatiktheaterSensors.ButtonPort.P16, function () {
    informatiktheaterScenes.nextScene()
})
informatiktheaterScenes.startShow(1)
```

Several micro:bits can follow the same show with `joinShowRadio`, `gotoSceneForAll` and `nextSceneForAll`.

## Sensors

```typescript
// Push-buttons (or step mats) pull the connector to ground when pressed.
informatiktheaterSensors.onButtonPressed(informatiktheaterSensors.ButtonPort.P16, function () {
    basic.showString("P")
})
informatiktheaterSensors.onButtonToggled(informatiktheaterSensors.ButtonPort.P16, function (switchedOn) {
    // switchedOn changes between false and true with every press.
    basic.showNumber(switchedOn ? 1 : 0)
})

// Ultrasonic sensor: choose the connector once, then measure the distance in centimeters.
informatiktheaterSensors.initUltrasonic(informatiktheaterSensors.UltrasonicPort.P14P13)
basic.showNumber(informatiktheaterSensors.ultrasonicDistance())

// Rotary encoder on P14, P13 and P16.
informatiktheaterSensors.onEncoderTurned(informatiktheaterSensors.RotationDirection.Clockwise, function () {
    basic.showString(">")
})
informatiktheaterSensors.onEncoderPressed(function () {
    basic.showIcon(IconNames.Heart)
})
```

The rotary encoder uses the connectors P14, P13 and P16. Do not use a push-button or the ultrasonic sensor on these connectors at the same time.

## NeoPixel strip

Colors are collected in the strip and sent to the LEDs by `show`. With the internal power source the brightness is lowered automatically so that the LEDs never draw more than the board can deliver.

```typescript
// A strip with 24 LEDs on connector P2, powered by the board.
let strip = informatiktheaterStrip.createStrip(informatiktheaterStrip.StripPin.P2, 24, informatiktheaterStrip.PowerSource.Internal)
strip.setBrightness(100)

// Light the first three LEDs red, then show the change.
strip.setPixels(0, informatiktheaterStrip.namedColor(informatiktheaterStrip.NamedColor.Red), 3)
strip.show()

// Show a rainbow and let it run around the strip.
strip.showRainbow(1, 255)
for (let i = 0; i < strip.length(); i++) {
    strip.rotate(1)
    strip.show()
    basic.pause(50)
}
```

### Colors (at the end of the strip category)

```typescript
// Named colors, mixed colors and colors from the color wheel are all plain numbers.
let red = informatiktheaterStrip.namedColor(informatiktheaterStrip.NamedColor.Red)
let orange = informatiktheaterStrip.rgb(255, 128, 0)
let green = informatiktheaterStrip.hueColor(85)
```

## LED matrix

Supported sizes are 16x16, 32x8, 64x8, 8x8 and the 20x20 net. The origin (0, 0) is the top left corner.

```typescript
// A 16x16 matrix on connector P1.
let matrix = informatiktheaterMatrix.createMatrix(informatiktheaterMatrix.MatrixPin.P1, informatiktheaterMatrix.MatrixSize.Size16x16, informatiktheaterStrip.PowerSource.Internal)
matrix.setBrightness(32)

// Show a heart, then a text (umlauts work), then scroll a text.
matrix.drawIcon(informatiktheaterMatrix.Icon.BigHeart, informatiktheaterStrip.namedColor(informatiktheaterStrip.NamedColor.Red))
basic.pause(1000)
matrix.clear()
matrix.showText("Hallo äöü", 0, informatiktheaterStrip.namedColor(informatiktheaterStrip.NamedColor.White))
basic.pause(1000)
matrix.scrollText("Hello", 50, informatiktheaterStrip.namedColor(informatiktheaterStrip.NamedColor.Orange))

// Set single pixels and show them.
matrix.clear()
matrix.setPixel(0, 0, informatiktheaterStrip.rgb(0, 0, 255))
matrix.show()
```

## Supported targets

* for PXT/microbit (micro:bit V1 and V2)

## License

MIT, see [LICENSE.txt](LICENSE.txt).
