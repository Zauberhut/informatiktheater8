/**
 * NeoPixel strips and the colors for them.
 */
//% weight=107 color=#3a4cf7 icon="\uf141" block="Stripe" block.loc.de="Strip"
//% groups='["Setup","Control","Features","Colors"]'
namespace informatiktheaterStrip {

    /** Connectors on the board that a NeoPixel strip can be attached to. */
    export enum StripPin {
        //% block="P2"
        P2 = DigitalPin.P2,
        //% block="P1"
        P1 = DigitalPin.P1,
        //% block="P14"
        P14 = DigitalPin.P14,
        //% block="P13"
        P13 = DigitalPin.P13,
        //% block="P16"
        P16 = DigitalPin.P16,
        //% block="board"
        //% block.loc.de="Board"
        Board = DigitalPin.P15
    }

    /** Where the strip gets its power from. */
    export enum PowerSource {
        //% block="internal"
        //% block.loc.de="intern"
        Internal,
        //% block="external"
        //% block.loc.de="extern"
        External
    }

    /** The internal power supply of the board can deliver about this current. */
    const INTERNAL_CURRENT_BUDGET_MA = 700;
    const MAX_CURRENT_PER_CHANNEL_MA = 20;
    const QUIESCENT_CURRENT_PER_LED_UA = 300;
    const BYTES_PER_PIXEL = 3;
    const WS2812B_MODE_RGB = 1; // data order green, red, blue

    /** All strips that were created (one per connector), so that they can be switched off together. */
    const createdStrips: Strip[] = [];

    function registerStrip(strip: Strip): void {
        for (let i = createdStrips.length - 1; i >= 0; i--) {
            if (createdStrips[i].pin == strip.pin) createdStrips.removeAt(i);
        }
        createdStrips.push(strip);
    }

    /**
     * Turns off all strips and matrices that were created, for example between two scenes.
     */
    export function switchOffAllStrips(): void {
        for (let i = 0; i < createdStrips.length; i++) {
            createdStrips[i].clear();
            createdStrips[i].show();
        }
    }

    /**
     * Tells the simulator that a NeoPixel strip is attached to a pin, so that it
     * is drawn and updated live. It has no effect on real hardware.
     * The simulator part expects the pin and the color mode as arguments.
     */
    //% parts="neopixel" trackArgs=0,1
    function attachSimulatorPart(pin: DigitalPin, mode: number): void {
    }

    /**
     * Creates a NeoPixel strip.
     * @param pin the connector of the strip, eg: informatiktheaterStrip.StripPin.P2
     * @param numLeds number of LEDs in the strip, eg: 60
     * @param powerSource where the strip is powered from, eg: informatiktheaterStrip.PowerSource.Internal
     */
    //% blockId=informatiktheater_createStrip
    //% block="NeoPixel strip at pin %pin|with %numLeds LEDs|power source %powerSource"
    //% block.loc.de="NeoPixels an Pin %pin|mit %numLeds Pixeln|Spannungsquelle %powerSource"
    //% numLeds.defl=60 numLeds.min=1 numLeds.max=1024
    //% powerSource.defl=informatiktheaterStrip.PowerSource.Internal
    //% blockSetVariable=strip
    //% parts="neopixel"
    //% group="Setup" weight=110
    //% help=github:informatiktheater/docs/strip
    export function createStrip(pin: StripPin, numLeds: number, powerSource: PowerSource): Strip {
        const strip = new Strip();
        const length = Math.max(1, Math.round(numLeds));
        strip.pin = pin as number as DigitalPin;
        strip.numLeds = length;
        strip.powerSource = powerSource;
        strip.brightness = 128;
        strip.limitedBrightness = 128;
        strip.colors = pins.createBuffer(length * BYTES_PER_PIXEL);
        strip.output = pins.createBuffer(length * BYTES_PER_PIXEL);
        pins.digitalWritePin(strip.pin, 0);
        attachSimulatorPart(strip.pin, WS2812B_MODE_RGB);
        registerStrip(strip);
        return strip;
    }

    /**
     * A strip of NeoPixel LEDs.
     * Colors are collected in memory and are sent to the LEDs by `show`.
     */
    export class Strip {
        pin: DigitalPin;
        numLeds: number;
        powerSource: PowerSource;
        brightness: number;
        /** Brightness that was really used for the last frame (0 to 255). */
        limitedBrightness: number;
        /** The colors as red, green, blue per pixel, without brightness applied. */
        colors: Buffer;
        /** The bytes that are sent to the LEDs: green, red, blue per pixel with brightness applied. */
        output: Buffer;

        /**
         * Shows one color on all LEDs.
         * @param color the color, eg: informatiktheaterStrip.NamedColor.Red
         */
        //% blockId=informatiktheater_stripShowColor
        //% block="%strip|show all Neopixel color %color=informatiktheater_namedColor"
        //% block.loc.de="%strip|setze alle Neopixeln auf %color=informatiktheater_namedColor"
        //% strip.defl=strip
        //% parts="neopixel"
        //% group="Control" weight=50
        //% help=github:informatiktheater/docs/strip
        showColor(color: number): void {
            const red = unpackRed(color);
            const green = unpackGreen(color);
            const blue = unpackBlue(color);
            for (let i = 0; i < this.numLeds; i++) {
                this.setRawPixel(i, red, green, blue);
            }
            this.show();
        }

        /**
         * Shows a pattern of two colors that repeats along the strip.
         * @param count1 number of LEDs in the first color, eg: 3
         * @param color1 the first color, eg: informatiktheaterStrip.NamedColor.Red
         * @param count2 number of LEDs in the second color, eg: 2
         * @param color2 the second color, eg: informatiktheaterStrip.NamedColor.Blue
         */
        //% blockId=informatiktheater_stripShowPattern
        //% block="%strip|show pattern: %count1 pixels %color1=informatiktheater_namedColor|then %count2 pixels %color2=informatiktheater_namedColor"
        //% block.loc.de="%strip|zeige Muster: %count1 Pixel %color1=informatiktheater_namedColor|dann %count2 Pixel %color2=informatiktheater_namedColor"
        //% strip.defl=strip
        //% count1.defl=3 count1.min=1 count1.max=1024
        //% count2.defl=2 count2.min=1 count2.max=1024
        //% inlineInputMode=inline
        //% parts="neopixel"
        //% group="Control" weight=47
        //% help=github:informatiktheater/docs/strip
        showPattern(count1: number, color1: number, count2: number, color2: number): void {
            const first = Math.max(1, Math.round(count1));
            const second = Math.max(1, Math.round(count2));
            const period = first + second;
            for (let i = 0; i < this.numLeds; i++) {
                this.setPixelColor(i, i % period < first ? color1 : color2);
            }
            this.show();
        }

        /**
         * Shows a rainbow on the strip.
         * @param startHue first position on the color wheel from 0 to 255, eg: 1
         * @param endHue last position on the color wheel from 0 to 255, eg: 255
         */
        //% blockId=informatiktheater_stripShowRainbow
        //% block="%strip|show rainbow from %startHue|to %endHue"
        //% block.loc.de="%strip|zeige Regenbogen von Farbton %startHue|bis %endHue"
        //% strip.defl=strip
        //% startHue.shadow="colorWheelHsvPicker" startHue.defl=1
        //% endHue.shadow="colorWheelHsvPicker" endHue.defl=255
        //% parts="neopixel"
        //% group="Control" weight=20
        //% help=github:informatiktheater/docs/strip
        showRainbow(startHue: number = 1, endHue: number = 255): void {
            const firstHue = Math.round((startHue * 360) / 255);
            const lastHue = Math.round((endHue * 360) / 255);
            // Go clockwise around the color wheel from the first to the last hue.
            let span = (lastHue + 360 - firstHue) % 360;
            if (lastHue != firstHue && span == 0) span = 360;

            const steps = Math.max(1, this.numLeds - 1);
            for (let i = 0; i < this.numLeds; i++) {
                const h = firstHue + Math.idiv(span * i, steps);
                this.setPixelColor(i, hsl(h, 100, 50));
            }
            this.show();
        }

        /**
         * Sets the color of one or more LEDs. Call `show` to see the change.
         * @param start index of the first LED, eg: 0
         * @param color the color, eg: informatiktheaterStrip.NamedColor.Blue
         * @param count how many LEDs get the color, eg: 1
         */
        //% blockId=informatiktheater_stripSetPixels
        //% block="%strip|set color of NeoPixel %start|to %color=informatiktheater_namedColor|amount %count"
        //% block.loc.de="%strip|setze Farbe von Neopixel an der Stelle %start|auf %color=informatiktheater_namedColor|Anzahl folgende %count"
        //% strip.defl=strip
        //% start.defl=0 start.min=0 start.max=1023
        //% count.defl=1 count.min=1 count.max=1024
        //% parts="neopixel"
        //% group="Control" weight=45
        //% help=github:informatiktheater/docs/strip
        setPixels(start: number, color: number, count: number): void {
            for (let i = 0; i < count; i++) {
                this.setPixelColor(start + i, color);
            }
        }

        /**
         * Sets the color of one LED. Call `show` to see the change.
         * LEDs outside of the strip are ignored.
         * @param index index of the LED, eg: 0
         * @param color the color, eg: 0xff0000
         */
        setPixelColor(index: number, color: number): void {
            this.setRawPixel(Math.round(index), unpackRed(color), unpackGreen(color), unpackBlue(color));
        }

        /**
         * Sends the colors to the LEDs.
         */
        //% blockId=informatiktheater_stripShow
        //% block="%strip|show"
        //% block.loc.de="%strip|anzeigen"
        //% strip.defl=strip
        //% parts="neopixel"
        //% group="Control" weight=51
        //% help=github:informatiktheater/docs/strip
        show(): void {
            this.fillOutput();
            ws2812b.sendBuffer(this.output, this.pin);
        }

        /**
         * Turns all LEDs off in memory. Call `show` to see the change.
         */
        //% blockId=informatiktheater_stripClear
        //% block="%strip|clear"
        //% block.loc.de="%strip|ausschalten"
        //% strip.defl=strip
        //% parts="neopixel"
        //% group="Control" weight=9
        //% help=github:informatiktheater/docs/strip
        clear(): void {
            this.colors.fill(0);
            
        }

        /**
         * Gets the number of LEDs in the strip.
         */
        //% blockId=informatiktheater_stripLength
        //% block="%strip|length"
        //% block.loc.de="%strip|Länge"
        //% strip.defl=strip
        //% group="Features" weight=60
        //% help=github:informatiktheater/docs/strip
        length(): number {
            return this.numLeds;
        }

        /**
         * Sets the brightness. With the internal power source the brightness is
         * lowered automatically if the LEDs would draw too much current.
         * @param brightness brightness from 0 (off) to 255 (full), eg: 150
         */
        //% blockId=informatiktheater_stripSetBrightness
        //% block="%strip|set brightness %brightness"
        //% block.loc.de="%strip|setze Helligkeit auf (0-255) %brightness"
        //% strip.defl=strip
        //% brightness.defl=150 brightness.min=0 brightness.max=255
        //% parts="neopixel"
        //% group="Setup" weight=41
        //% help=github:informatiktheater/docs/strip
        setBrightness(brightness: number): void {
            this.brightness = Math.clamp(0, 255, Math.round(brightness));
        }

        /**
         * Moves all colors along the strip. The LEDs that become free are turned off.
         * @param offset number of LEDs to move, eg: 1
         */
        //% blockId=informatiktheater_stripShift
        //% block="%strip|shift pixels by %offset"
        //% block.loc.de="%strip|verschiebe NeoPixel um %offset"
        //% strip.defl=strip
        //% offset.defl=1
        //% parts="neopixel"
        //% group="Control" weight=40
        //% help=github:informatiktheater/docs/strip
        shift(offset: number = 1): void {
            this.colors.shift(-Math.round(offset) * BYTES_PER_PIXEL);
        }

        /**
         * Moves all colors along the strip. The colors that leave the strip come back at the other end.
         * @param offset number of LEDs to rotate, eg: 1
         */
        //% blockId=informatiktheater_stripRotate
        //% block="%strip|rotate pixels by %offset"
        //% block.loc.de="%strip|rotiere NeoPixel um %offset"
        //% strip.defl=strip
        //% offset.defl=1
        //% parts="neopixel"
        //% group="Control" weight=39
        //% help=github:informatiktheater/docs/strip
        rotate(offset: number = 1): void {
            this.colors.rotate(-Math.round(offset) * BYTES_PER_PIXEL);
        }

        private setRawPixel(index: number, red: number, green: number, blue: number): void {
            if (index < 0 || index >= this.numLeds) return;
            const offset = index * BYTES_PER_PIXEL;
            this.colors[offset] = red;
            this.colors[offset + 1] = green;
            this.colors[offset + 2] = blue;
        }

        /** Estimates the current in mA that the LEDs draw at a brightness. */
        private estimateCurrent(brightness: number): number {
            let sum = 0;
            const end = this.numLeds * BYTES_PER_PIXEL;
            for (let i = 0; i < end; i++) {
                sum += this.colors[i];
            }
            const dynamic = Math.idiv(Math.idiv(sum * brightness, 255) * MAX_CURRENT_PER_CHANNEL_MA, 255);
            const quiescent = Math.idiv(this.numLeds * QUIESCENT_CURRENT_PER_LED_UA, 1000);
            return dynamic + quiescent;
        }

        /**
         * Finds the brightness for the next frame. It never exceeds the current
         * budget of the internal power supply: it drops at once when needed and
         * rises slowly while the limit is active, so that it does not flicker.
         */
        private nextBrightness(): number {
            let target = this.brightness;
            let limited = false;
            if (this.powerSource == PowerSource.Internal) {
                const currentAtFull = this.estimateCurrent(255);
                if (currentAtFull > 0) {
                    const limit = Math.min(255, Math.idiv(INTERNAL_CURRENT_BUDGET_MA * 255, currentAtFull));
                    if (limit < target) {
                        target = limit;
                        limited = true;
                    }
                }
            }
            if (target < this.limitedBrightness || !limited) {
                this.limitedBrightness = target;
            } else {
                this.limitedBrightness += Math.max(1, Math.idiv(target - this.limitedBrightness, 8));
                this.limitedBrightness = Math.min(this.limitedBrightness, target);
            }
            return this.limitedBrightness;
        }

        /** Copies the colors to the output buffer: applies the brightness and reorders to green, red, blue. */
        private fillOutput(): void {
            const brightness = this.nextBrightness();
            for (let i = 0; i < this.numLeds; i++) {
                const offset = i * BYTES_PER_PIXEL;
                const red = this.colors[offset];
                const green = this.colors[offset + 1];
                const blue = this.colors[offset + 2];
                this.output[offset] = brightness < 255 ? (green * brightness) >> 8 : green;
                this.output[offset + 1] = brightness < 255 ? (red * brightness) >> 8 : red;
                this.output[offset + 2] = brightness < 255 ? (blue * brightness) >> 8 : blue;
            }
        }
    }
}
