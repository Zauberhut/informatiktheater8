# Sensors

Blocks for the ultrasonic sensor, push-buttons and the rotary encoder.

## Initialize ultrasonic sensor

```sig
informatiktheaterSensors.initUltrasonic(informatiktheaterSensors.UltrasonicPort.P2P1)
```

Selects the connector of the ultrasonic sensor: P2/P1 or P14/P13. Without this block P2/P1 is used.

## Ultrasonic distance

```sig
informatiktheaterSensors.ultrasonicDistance()
```

Measures the distance to an object in centimeters. It returns 0 when no object is found.

```typescript
informatiktheaterSensors.initUltrasonic(informatiktheaterSensors.UltrasonicPort.P14P13)
basic.showNumber(informatiktheaterSensors.ultrasonicDistance())
```

## On push-button pressed

```sig
informatiktheaterSensors.onButtonPressed(informatiktheaterSensors.ButtonPort.P16, function () {})
```

Runs code when a push-button (or a step mat) on a connector is pressed. A pressed button connects the connector to ground.

## On push-button released

```sig
informatiktheaterSensors.onButtonReleased(informatiktheaterSensors.ButtonPort.P16, function () {})
```

Runs code when the push-button is released.

## On push-button on/off

```sig
informatiktheaterSensors.onButtonToggled(informatiktheaterSensors.ButtonPort.P16, function (switchedOn) {})
```

Runs code with every press. The state `switchedOn` changes between false and true with each press.

```typescript
informatiktheaterSensors.onButtonToggled(informatiktheaterSensors.ButtonPort.P16, function (switchedOn) {
    basic.showNumber(switchedOn ? 1 : 0)
})
```

## On rotary encoder turned

```sig
informatiktheaterSensors.onEncoderTurned(informatiktheaterSensors.RotationDirection.Clockwise, function () {})
```

Runs code when the rotary encoder is turned one step in a direction. The encoder uses the connectors P14, P13 and P16.

## On rotary encoder pressed

```sig
informatiktheaterSensors.onEncoderPressed(function () {})
```

Runs code when the rotary encoder is pressed. This is the same as a push-button on P16.
