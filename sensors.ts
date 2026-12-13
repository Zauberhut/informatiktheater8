/**
 * Sensors and inputs of the board: ultrasonic sensor, push-buttons and rotary encoder.
 */
//% weight=108 color=#3a4cf7 icon="\uf06e" block="Sensors" block.loc.de="Sensoren"
//% groups='["Ultrasonic","Rotary encoder","Push-button"]'
namespace informatiktheaterSensors {

    /** Connectors for the ultrasonic sensor: echo pin first, trigger pin second. */
    export enum UltrasonicPort {
        //% block="P2/P1"
        P2P1,
        //% block="P14/P13"
        P14P13
    }

    /** Connectors that a push-button (or a step mat) can be attached to. */
    export enum ButtonPort {
        //% block="P2"
        P2 = 1,
        //% block="P14"
        P14 = 2,
        //% block="P16"
        P16 = 3,
        //% block="P1"
        P1 = 4,
        //% block="P13"
        P13 = 5
    }

    /** Turning directions of the rotary encoder. */
    export enum RotationDirection {
        //% block="clockwise"
        //% block.loc.de="rechts"
        Clockwise = 1,
        //% block="counterclockwise"
        //% block.loc.de="links"
        Counterclockwise = 2
    }

    // ── Ultrasonic sensor ────────────────────────────────────────────────

    const ECHO_TIMEOUT_US = 25000;
    const MICROSECONDS_PER_CM = 55.68; // calibrated for the Hiwonder sensor

    let echoPin = DigitalPin.P2;
    let triggerPin = DigitalPin.P1;
    let lastEcho = 0;

    /**
     * Selects the connector of the ultrasonic sensor.
     * @param port the connector, eg: informatiktheaterSensors.UltrasonicPort.P2P1
     */
    //% blockId=informatiktheater_initUltrasonic
    //% block="initialize ultrasonic sensor on %port"
    //% block.loc.de="initialisiere Ultraschall|%port"
    //% group="Ultrasonic" weight=170
    //% help=github:informatiktheater/docs/sensors
    export function initUltrasonic(port: UltrasonicPort): void {
        if (port == UltrasonicPort.P2P1) {
            echoPin = DigitalPin.P2;
            triggerPin = DigitalPin.P1;
        } else {
            echoPin = DigitalPin.P14;
            triggerPin = DigitalPin.P13;
        }
        lastEcho = 0;
    }

    /**
     * Measures the distance to an object in centimeters.
     * Returns 0 if no object is found.
     */
    //% blockId=informatiktheater_ultrasonicDistance
    //% block="ultrasonic distance (cm)"
    //% block.loc.de="Ultraschall|Distanz (cm)"
    //% group="Ultrasonic" weight=160
    //% help=github:informatiktheater/docs/sensors
    export function ultrasonicDistance(): number {
        pins.setPull(echoPin, PinPullMode.PullNone);
        pins.setPull(triggerPin, PinPullMode.PullNone);

        pins.digitalWritePin(triggerPin, 0);
        control.waitMicros(2);
        pins.digitalWritePin(triggerPin, 1);
        control.waitMicros(10);
        pins.digitalWritePin(triggerPin, 0);
        control.waitMicros(5);

        let echo = pins.pulseIn(echoPin, PulseValue.High, ECHO_TIMEOUT_US);
        // A single failed measurement repeats the previous one.
        if (echo == 0 && lastEcho != 0) echo = lastEcho;
        lastEcho = echo;
        return Math.round(echo / MICROSECONDS_PER_CM);
    }

    // ── Push-buttons ─────────────────────────────────────────────────────

    const BUTTON_EVENT_BASE = 4300; // 4301 to 4305, one id per connector
    const BUTTON_PRESSED = 1;
    const BUTTON_RELEASED = 2;
    const BUTTON_TOGGLE = 3; // raised together with BUTTON_PRESSED, so that on/off blocks do not clash with pressed blocks
    const BUTTON_DEBOUNCE_MS = 50;
    const BUTTON_POLL_MS = 5;

    let watchedPorts: number[] = [];

    function buttonPin(port: ButtonPort): DigitalPin {
        switch (port) {
            case ButtonPort.P2: return DigitalPin.P2;
            case ButtonPort.P14: return DigitalPin.P14;
            case ButtonPort.P1: return DigitalPin.P1;
            case ButtonPort.P13: return DigitalPin.P13;
            default: return DigitalPin.P16;
        }
    }

    /**
     * Starts one background watcher per connector. It raises an event whenever
     * the (debounced) state of the push-button changes.
     * A pressed button connects the pin to ground.
     */
    function watchButton(port: ButtonPort): void {
        if (watchedPorts.indexOf(port) >= 0) return;
        watchedPorts.push(port);
        const pin = buttonPin(port);
        pins.setPull(pin, PinPullMode.PullUp);
        let lastLevel = pins.digitalReadPin(pin);
        let lastChange = 0;
        control.inBackground(function () {
            while (true) {
                const level = pins.digitalReadPin(pin);
                const now = control.millis();
                if (level != lastLevel && now - lastChange > BUTTON_DEBOUNCE_MS) {
                    lastLevel = level;
                    lastChange = now;
                    if (level == 0) {
                        control.raiseEvent(BUTTON_EVENT_BASE + port, BUTTON_TOGGLE);
                        control.raiseEvent(BUTTON_EVENT_BASE + port, BUTTON_PRESSED);
                    } else {
                        control.raiseEvent(BUTTON_EVENT_BASE + port, BUTTON_RELEASED);
                    }
                }
                basic.pause(BUTTON_POLL_MS);
            }
        });
    }

    /**
     * Runs code when a push-button is pressed.
     * @param port the connector of the button, eg: informatiktheaterSensors.ButtonPort.P2
     */
    //% blockId=informatiktheater_onButtonPressed
    //% block="on button press at %port"
    //% block.loc.de="Taster drücken|auf|%port"
    //% group="Push-button" weight=20
    //% help=github:informatiktheater/docs/sensors
    export function onButtonPressed(port: ButtonPort, handler: () => void): void {
        watchButton(port);
        control.onEvent(BUTTON_EVENT_BASE + port, BUTTON_PRESSED, handler);
    }

    /**
     * Runs code when a push-button is released.
     * @param port the connector of the button, eg: informatiktheaterSensors.ButtonPort.P2
     */
    //% blockId=informatiktheater_onButtonReleased
    //% block="on button released at %port"
    //% block.loc.de="Taster loslassen|auf|%port"
    //% group="Push-button" weight=12
    //% help=github:informatiktheater/docs/sensors
    export function onButtonReleased(port: ButtonPort, handler: () => void): void {
        watchButton(port);
        control.onEvent(BUTTON_EVENT_BASE + port, BUTTON_RELEASED, handler);
    }

    /**
     * Runs code every time a push-button is pressed and tells whether it is now switched on.
     * The state changes between off and on with each press.
     * @param port the connector of the button, eg: informatiktheaterSensors.ButtonPort.P2
     */
    //% blockId=informatiktheater_onButtonToggled
    //% block="on push-button on/off at %port|state"
    //% block.loc.de="Taster ein/aus|auf %port|Status"
    //% draggableParameters="reporter"
    //% group="Push-button" weight=8
    //% help=github:informatiktheater/docs/sensors
    export function onButtonToggled(port: ButtonPort, handler: (switchedOn: boolean) => void): void {
        watchButton(port);
        let switchedOn = false;
        control.onEvent(BUTTON_EVENT_BASE + port, BUTTON_TOGGLE, function () {
            switchedOn = !switchedOn;
            handler(switchedOn);
        });
    }

    // ── Rotary encoder ───────────────────────────────────────────────────

    // The encoder is wired to fixed connectors: DT = P14, CLK = P13, switch = P16.
    const ENCODER_DT_PIN = DigitalPin.P14;
    const ENCODER_CLK_PIN = DigitalPin.P13;
    const ENCODER_EVENT_BASE = 4310; // 4311 and 4312, one id per direction
    const ENCODER_STEPS_PER_DETENT = 4;
    const ENCODER_POLL_MS = 1;

    /**
     * Change of position for each transition of the two encoder signals (gray code).
     * Index: (previous state << 2) | current state, where the state is (CLK << 1) | DT.
     */
    const ENCODER_TRANSITIONS: number[] = [
        0, 1, -1, 0,
        -1, 0, 0, 1,
        1, 0, 0, -1,
        0, -1, 1, 0
    ];

    let encoderStarted = false;

    function readEncoderState(): number {
        const clk = pins.digitalReadPin(ENCODER_CLK_PIN) & 1;
        const dt = pins.digitalReadPin(ENCODER_DT_PIN) & 1;
        return (clk << 1) | dt;
    }

    /** Starts decoding the rotary encoder in the background (only once). */
    function startEncoder(): void {
        if (encoderStarted) return;
        encoderStarted = true;
        pins.setPull(ENCODER_CLK_PIN, PinPullMode.PullUp);
        pins.setPull(ENCODER_DT_PIN, PinPullMode.PullUp);
        let previousState = readEncoderState();
        let steps = 0;
        control.inBackground(function () {
            while (true) {
                const state = readEncoderState();
                const change = ENCODER_TRANSITIONS[(previousState << 2) | state];
                previousState = state;
                if (change != 0) {
                    steps += change;
                    if (steps >= ENCODER_STEPS_PER_DETENT) {
                        steps = 0;
                        control.raiseEvent(ENCODER_EVENT_BASE + RotationDirection.Clockwise, RotationDirection.Clockwise);
                    } else if (steps <= -ENCODER_STEPS_PER_DETENT) {
                        steps = 0;
                        control.raiseEvent(ENCODER_EVENT_BASE + RotationDirection.Counterclockwise, RotationDirection.Counterclockwise);
                    }
                }
                basic.pause(ENCODER_POLL_MS);
            }
        });
    }

    /**
     * Runs code when the rotary encoder is turned one step. It uses the connectors P14, P13 and P16.
     * @param direction the turning direction, eg: informatiktheaterSensors.RotationDirection.Clockwise
     */
    //% blockId=informatiktheater_onEncoderTurned
    //% block="on rotary encoder turned %direction"
    //% block.loc.de="Wenn der Drehknopf nach %direction gedreht wird"
    //% group="Rotary encoder" weight=100
    //% help=github:informatiktheater/docs/sensors
    export function onEncoderTurned(direction: RotationDirection, handler: () => void): void {
        startEncoder();
        control.onEvent(ENCODER_EVENT_BASE + direction, direction, handler);
    }

    /**
     * Runs code when the rotary encoder is pressed. It uses the connector P16.
     */
    //% blockId=informatiktheater_onEncoderPressed
    //% block="on rotary encoder pressed"
    //% block.loc.de="Wenn der Drehknopf gedrückt wird"
    //% group="Rotary encoder" weight=90
    //% help=github:informatiktheater/docs/sensors
    export function onEncoderPressed(handler: () => void): void {
        onButtonPressed(ButtonPort.P16, handler);
    }
}
