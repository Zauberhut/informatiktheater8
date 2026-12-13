# Informatiktheater

Blocks for the Hiwonder Startbit V2 expansion board: the battery, servos and DC motors.
The board is connected to the micro:bit by the serial connection on P12 and P8. It is opened the first time one of these blocks runs. The board itself is only available on real hardware; the simulator just accepts the messages.

## Set servo

```sig
informatiktheater.setServo(informatiktheater.ServoChannel.S1, 90, 300)
```

Moves the servo on a connector (S1 to S6) to an angle between 0 and 180 degrees. The movement takes the given duration in milliseconds. The block does not wait until the servo has arrived.

```typescript
informatiktheater.setServo(informatiktheater.ServoChannel.S1, 0, 500)
basic.pause(700)
informatiktheater.setServo(informatiktheater.ServoChannel.S1, 180, 500)
```

## Run motor

```sig
informatiktheater.runMotor(informatiktheater.MotorSelection.Motor1, informatiktheater.MotorDirection.Forward, 50)
```

Runs motor 1, motor 2 or both in a direction at a speed from 0 to 100. Values outside of the range are limited to it.

## Stop motor

```sig
informatiktheater.stopMotor(informatiktheater.MotorSelection.Both)
```

Stops motor 1, motor 2 or both.

```typescript
informatiktheater.runMotor(informatiktheater.MotorSelection.Both, informatiktheater.MotorDirection.Backward, 30)
basic.pause(1000)
informatiktheater.stopMotor(informatiktheater.MotorSelection.Both)
```

## Battery voltage

```sig
informatiktheater.batteryVoltage()
```

Returns the battery voltage in millivolts that the board reported last. The value is 0 until the board has sent its first report.

## Beep when battery is low

```sig
informatiktheater.warnOnLowBattery(6800)
```

Plays a warning tone as long as the battery voltage is below the given limit in millivolts.

```typescript
informatiktheater.warnOnLowBattery(6800)
```
