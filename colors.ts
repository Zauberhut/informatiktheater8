namespace informatiktheaterStrip {

    /** Well-known colors for NeoPixel strips and matrices. */
    export enum NamedColor {
        //% block="red"
        //% block.loc.de="rot"
        Red = 0xff0000,
        //% block="orange"
        //% block.loc.de="orange"
        Orange = 0xffa500,
        //% block="yellow"
        //% block.loc.de="gelb"
        Yellow = 0xffff00,
        //% block="green"
        //% block.loc.de="grün"
        Green = 0x00ff00,
        //% block="blue"
        //% block.loc.de="blau"
        Blue = 0x0000ff,
        //% block="indigo"
        //% block.loc.de="indigo"
        Indigo = 0x4b0082,
        //% block="violet"
        //% block.loc.de="violett"
        Violet = 0x8a2be2,
        //% block="pink"
        //% block.loc.de="pink"
        Pink = 0xff00ff,
        //% block="white"
        //% block.loc.de="weiss"
        White = 0xffffff,
        //% block="black (off)"
        //% block.loc.de="schwarz (aus)"
        Black = 0x000000
    }

    export function packRgb(red: number, green: number, blue: number): number {
        return ((red & 0xff) << 16) | ((green & 0xff) << 8) | (blue & 0xff);
    }

    export function unpackRed(rgb: number): number {
        return (rgb >> 16) & 0xff;
    }

    export function unpackGreen(rgb: number): number {
        return (rgb >> 8) & 0xff;
    }

    export function unpackBlue(rgb: number): number {
        return rgb & 0xff;
    }

    /**
     * Gets the RGB value of a named color.
     * @param color the named color, eg: informatiktheaterStrip.NamedColor.Red
     */
    //% blockId=informatiktheater_namedColor
    //% block="%color"
    //% block.loc.de="%color"
    //% group="Colors" weight=8
    //% help=github:informatiktheater/docs/strip
    export function namedColor(color: NamedColor): number {
        return color;
    }

    /**
     * Mixes a color from red, green and blue parts.
     * @param red amount of red from 0 to 255, eg: 255
     * @param green amount of green from 0 to 255, eg: 128
     * @param blue amount of blue from 0 to 255, eg: 0
     */
    //% blockId=informatiktheater_rgb
    //% block="red %red|green %green|blue %blue"
    //% block.loc.de="rot %red|grün %green|blau %blue"
    //% red.min=0 red.max=255 red.defl=255
    //% green.min=0 green.max=255 green.defl=255
    //% blue.min=0 blue.max=255 blue.defl=255
    //% group="Colors" weight=6
    //% help=github:informatiktheater/docs/strip
    export function rgb(red: number, green: number, blue: number): number {
        return packRgb(red, green, blue);
    }

    /**
     * Gets a fully saturated color from the color wheel.
     * @param hue position on the color wheel from 0 to 255, eg: 0
     */
    //% blockId=informatiktheater_hue
    //% block="hue %hue"
    //% block.loc.de="Farbe (0-255) %hue"
    //% hue.shadow="colorWheelHsvPicker"
    //% group="Colors" weight=7
    //% help=github:informatiktheater/docs/strip
    export function hueColor(hue: number): number {
        return hsl(Math.idiv(hue * 360, 255), 100, 50);
    }

    /**
     * Converts hue, saturation and luminance to an RGB value.
     * @param h hue from 0 to 359
     * @param s saturation from 0 to 99
     * @param l luminance from 0 to 99
     */
    export function hsl(h: number, s: number, l: number): number {
        h = Math.round(h) % 360;
        s = Math.clamp(0, 99, Math.round(s));
        l = Math.clamp(0, 99, Math.round(l));

        const c = Math.idiv(((100 - Math.abs(2 * l - 100)) * s) << 8, 10000);
        const h1 = Math.idiv(h, 60);
        const h2 = Math.idiv((h - h1 * 60) * 256, 60);
        const x = (c * (256 - Math.abs(((h1 % 2) << 8) + h2 - 256))) >> 8;

        let r = 0;
        let g = 0;
        let b = 0;
        switch (h1) {
            case 0: r = c; g = x; b = 0; break;
            case 1: r = x; g = c; b = 0; break;
            case 2: r = 0; g = c; b = x; break;
            case 3: r = 0; g = x; b = c; break;
            case 4: r = x; g = 0; b = c; break;
            default: r = c; g = 0; b = x; break;
        }

        const m = Math.idiv(Math.idiv((l * 2) << 8, 100) - c, 2);
        return packRgb(r + m, g + m, b + m);
    }

    /**
     * Color picker with bright colors that suit LEDs.
     * It is used by the pixel picture blocks of the matrix.
     */
    //% blockId=informatiktheater_colorPicker block="%value"
    //% shim=TD_ID colorSecondary="#FFFFFF"
    //% value.fieldEditor="colornumber" value.fieldOptions.decompileLiterals=true
    //% value.defl='#ff0000'
    //% value.fieldOptions.colours='["#000000","#ff0000","#ffa500","#ffff00","#00ff00","#0000ff","#00ffff","#ff00ff","#8a2be2","#ffffff"]'
    //% value.fieldOptions.columns=5 value.fieldOptions.className='rgbColorPicker'
    //% group="Colors" weight=5
    //% help=github:informatiktheater/docs/strip
    export function colorPicker(value: number): number {
        return value;
    }
}
