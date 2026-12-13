/**
 * Blocks for the Hiwonder Startbit V2 expansion board and its peripherals.
 */
//% weight=110 color=#3a4cf7 icon="\uf0eb" block="Stage Board" block.loc.de="Informatiktheater"
//% groups='["Battery","Motors","Servos"]'
namespace informatiktheater {

    /** Motors that can be addressed on the board. */
    export enum MotorSelection {
        //% block="motor 1"
        //% block.loc.de="Motor 1"
        Motor1,
        //% block="motor 2"
        //% block.loc.de="Motor 2"
        Motor2,
        //% block="motors 1 + 2"
        //% block.loc.de="Motor 1 + 2"
        Both
    }

    /** Rotation direction of a DC motor. */
    export enum MotorDirection {
        //% block="forward"
        //% block.loc.de="vorwärts"
        Forward,
        //% block="backward"
        //% block.loc.de="rückwärts"
        Backward
    }

    /** Servo connectors S1 to S6 on the board. */
    export enum ServoChannel {
        //% block="S1"
        S1 = 1,
        //% block="S2"
        S2 = 2,
        //% block="S3"
        S3 = 3,
        //% block="S4"
        S4 = 4,
        //% block="S5"
        S5 = 5,
        //% block="S6"
        S6 = 6
    }

    const BOARD_HEADER = 0x55;
    const COMMAND_SERVO = 0x03;
    const COMMAND_MOTORS = 0x32;
    const BATTERY_MILLIVOLTS_PER_STEP = 78.63;
    const DEFAULT_LOW_BATTERY_MV = 6800;
    const MAX_RECEIVE_LENGTH = 64;

    let boardStarted = false;
    let receiveBuffer = "";
    let batteryMillivolts = 0;
    let lowBatteryLimit = 0; // 0 = no warning
    let motor1Speed = 0;
    let motor2Speed = 0;

    /**
     * Opens the serial connection to the board on first use and starts
     * listening for its status messages.
     */
    function startBoard(): void {
        if (boardStarted) return;
        boardStarted = true;
        serial.redirect(SerialPin.P12, SerialPin.P8, BaudRate.BaudRate115200);
        control.inBackground(function () {
            while (true) {
                readBoardMessages();
                if (lowBatteryLimit > 0 && batteryMillivolts > 0 && batteryMillivolts < lowBatteryLimit) {
                    music.playTone(988, music.beat(BeatFraction.Whole));
                }
                basic.pause(20);
            }
        });
        basic.pause(2000); // give the board time to boot
    }

    function readBoardMessages(): void {
        const chunk = serial.readString();
        if (!chunk) return;
        receiveBuffer += chunk;
        let end = receiveBuffer.indexOf("$");
        while (end >= 0) {
            handleBoardMessage(receiveBuffer.substr(0, end));
            receiveBuffer = receiveBuffer.substr(end + 1, receiveBuffer.length);
            end = receiveBuffer.indexOf("$");
        }
        if (receiveBuffer.length > MAX_RECEIVE_LENGTH) receiveBuffer = "";
    }

    /** Battery messages look like "A" + 4 characters + 2 hex digits (7 characters in total). */
    function handleBoardMessage(message: string): void {
        if (message.charAt(0) != "A" || message.length != 7) return;
        const steps = parseInt(message.substr(5, 2), 16);
        if (!isNaN(steps)) {
            batteryMillivolts = Math.round(steps * BATTERY_MILLIVOLTS_PER_STEP);
        }
    }

    /**
     * Returns the battery voltage reported by the board in millivolts.
     * The value is 0 until the board has sent its first report.
     */
    //% blockId=informatiktheater_batteryVoltage
    //% block="battery voltage (mV)"
    //% block.loc.de="Batteriespannung (mV)"
    //% group="Battery" weight=20
    //% help=github:informatiktheater/docs/board
    export function batteryVoltage(): number {
        startBoard();
        return batteryMillivolts;
    }

    /**
     * Plays a warning tone as long as the battery voltage is below the given limit.
     * @param millivolts voltage limit in millivolts, eg: 6800
     */
    //% blockId=informatiktheater_warnOnLowBattery
    //% block="beep when battery is below %millivolts mV"
    //% block.loc.de="Piepsen wenn Batterie unter %millivolts mV"
    //% millivolts.defl=6800 millivolts.min=5000 millivolts.max=8400
    //% group="Battery" weight=10
    //% help=github:informatiktheater/docs/board
    export function warnOnLowBattery(millivolts: number = DEFAULT_LOW_BATTERY_MV): void {
        startBoard();
        lowBatteryLimit = Math.clamp(0, 12000, Math.round(millivolts));
    }

    function sendToBoard(buf: Buffer): void {
        startBoard();
        serial.writeBuffer(buf);
    }

    /**
     * Moves a servo to an angle.
     * @param channel the servo connector, eg: informatiktheater.ServoChannel.S1
     * @param angle target angle from 0 to 180 degrees, eg: 90
     * @param duration time the movement takes in milliseconds, eg: 300
     */
    //% blockId=informatiktheater_setServo
    //% block="set servo %channel to angle %angle| for %duration ms"
    //% block.loc.de="setze Servomotor %channel auf Winkel (0 - 180°) %angle| für Dauer (ms) %duration"
    //% channel.defl=informatiktheater.ServoChannel.S1
    //% angle.shadow=protractorPicker angle.defl=90
    //% duration.shadow=timePicker duration.defl=300
    //% inlineInputMode=inline
    //% group="Servos" weight=100
    //% help=github:informatiktheater/docs/board
    export function setServo(channel: ServoChannel, angle: number, duration: number = 300): void {
        const clampedAngle = Math.clamp(0, 180, Math.round(angle));
        const pulseWidth = 500 + Math.idiv(clampedAngle * 2000, 180); // 500 to 2500 microseconds
        const buf = pins.createBuffer(10);
        buf[0] = BOARD_HEADER;
        buf[1] = BOARD_HEADER;
        buf[2] = 0x08; // length of the rest of the message
        buf[3] = COMMAND_SERVO;
        buf[4] = 0x01; // one servo
        buf.setNumber(NumberFormat.UInt16LE, 5, Math.clamp(0, 65535, Math.round(duration)));
        buf[7] = channel;
        buf.setNumber(NumberFormat.UInt16LE, 8, pulseWidth);
        sendToBoard(buf);
        basic.pause(1);
    }

    /**
     * Runs a DC motor.
     * @param motor the motor to run, eg: informatiktheater.MotorSelection.Motor1
     * @param direction the rotation direction
     * @param speed speed from 0 to 100, eg: 50
     */
    //% blockId=informatiktheater_runMotor
    //% block="run %motor in direction %direction at speed %speed"
    //% block.loc.de="%motor in Richtung %direction mit Geschwindigkeit (0 - 100) %speed"
    //% speed.min=0 speed.max=100 speed.defl=50
    //% group="Motors" weight=96
    //% help=github:informatiktheater/docs/board
    export function runMotor(motor: MotorSelection, direction: MotorDirection, speed: number): void {
        const clampedSpeed = Math.clamp(0, 100, Math.round(speed));
        // The board expects forward as a negative value.
        const value = direction == MotorDirection.Forward ? -clampedSpeed : clampedSpeed;
        if (motor == MotorSelection.Motor1 || motor == MotorSelection.Both) motor1Speed = value;
        if (motor == MotorSelection.Motor2 || motor == MotorSelection.Both) motor2Speed = value;
        sendMotorSpeeds();
    }

    /**
     * Stops a DC motor.
     * @param motor the motor to stop, eg: informatiktheater.MotorSelection.Both
     */
    //% blockId=informatiktheater_stopMotor
    //% block="stop %motor"
    //% block.loc.de="%motor stoppen"
    //% group="Motors" weight=94
    //% help=github:informatiktheater/docs/board
    export function stopMotor(motor: MotorSelection): void {
        if (motor == MotorSelection.Motor1 || motor == MotorSelection.Both) motor1Speed = 0;
        if (motor == MotorSelection.Motor2 || motor == MotorSelection.Both) motor2Speed = 0;
        sendMotorSpeeds();
    }

    /**
     * Stops both motors, but only if the board has been used before.
     * It does not open the board connection on its own.
     */
    export function stopAllMotors(): void {
        if (!boardStarted) return;
        motor1Speed = 0;
        motor2Speed = 0;
        sendMotorSpeeds();
    }

    function sendMotorSpeeds(): void {
        const buf = pins.createBuffer(6);
        buf[0] = BOARD_HEADER;
        buf[1] = BOARD_HEADER;
        buf[2] = 0x04;
        buf[3] = COMMAND_MOTORS;
        buf.setNumber(NumberFormat.Int8LE, 4, motor1Speed);
        buf.setNumber(NumberFormat.Int8LE, 5, motor2Speed);
        sendToBoard(buf);
    }
}
