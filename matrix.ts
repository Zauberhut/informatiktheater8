/**
 * LED matrices made of NeoPixels.
 */
//% weight=107 color=#3a4cf7 icon="\uf00a" block="Matrix"
//% groups='["Setup","Features","Colors"]'
namespace informatiktheaterMatrix {

    /** Sizes of the supported LED matrices. */
    export enum MatrixSize {
        //% block="16x16"
        Size16x16,
        //% block="32x8"
        Size32x8,
        //% block="64x8"
        Size64x8,
        //% block="8x8"
        Size8x8,
        //% block="20x20 net"
        //% block.loc.de="Netz 20x20"
        Size20x20
    }

    /** Connectors on the board that a matrix can be attached to. */
    export enum MatrixPin {
        //% block="P2"
        P2 = DigitalPin.P2,
        //% block="P1"
        P1 = DigitalPin.P1,
        //% block="P14"
        P14 = DigitalPin.P14,
        //% block="P13"
        P13 = DigitalPin.P13,
        //% block="P16"
        P16 = DigitalPin.P16
    }


    /** Pre-defined 16x16 pictures. */
    export enum Icon {
        //% block="laughing smiley"
        //% block.loc.de="Smiley lachen"
        LaughingSmiley,
        //% block="smiling smiley"
        //% block.loc.de="Smiley schmunzeln"
        SmilingSmiley,
        //% block="flat smiley"
        //% block.loc.de="Smiley Strich"
        FlatSmiley,
        //% block="worried smiley"
        //% block.loc.de="Smiley betrübt"
        WorriedSmiley,
        //% block="sad smiley"
        //% block.loc.de="Smiley traurig"
        SadSmiley,
        //% block="big heart"
        //% block.loc.de="Herz gross"
        BigHeart,
        //% block="medium heart"
        //% block.loc.de="Herz mittel"
        MediumHeart,
        //% block="small heart"
        //% block.loc.de="Herz klein"
        SmallHeart,
        //% block="skull 1"
        //% block.loc.de="Totenkopf 1"
        Skull1,
        //% block="skull 2"
        //% block.loc.de="Totenkopf 2"
        Skull2,
        //% block="arrow right"
        //% block.loc.de="Pfeil rechts"
        ArrowRight,
        //% block="arrow left"
        //% block.loc.de="Pfeil links"
        ArrowLeft,
        //% block="sun"
        //% block.loc.de="Sonne"
        Sun,
        //% block="cross"
        //% block.loc.de="X"
        Cross,
        //% block="dancer right"
        //% block.loc.de="Tanz rechts"
        DancerRight,
        //% block="dancer center"
        //% block.loc.de="Tanz mitte"
        DancerCenter,
        //% block="dancer left"
        //% block.loc.de="Tanz links"
        DancerLeft,
        //% block="music note"
        //% block.loc.de="Musiknote"
        MusicNote,
        //% block="forbidden"
        //% block.loc.de="Verboten"
        Forbidden,
        //% block="arrow up"
        //% block.loc.de="Pfeil hoch"
        ArrowUp,
        //% block="arrow down"
        //% block.loc.de="Pfeil runter"
        ArrowDown,
        //% block="check mark"
        //% block.loc.de="Haken"
        Check,
        //% block="star"
        //% block.loc.de="Stern"
        Star,
        //% block="lightning"
        //% block.loc.de="Blitz"
        Lightning,
        //% block="house"
        //% block.loc.de="Haus"
        House,
        //% block="ghost"
        //% block.loc.de="Geist"
        Ghost,
        //% block="robot"
        //% block.loc.de="Roboter"
        Robot,
        //% block="cat"
        //% block.loc.de="Katze"
        Cat,
        //% block="rocket"
        //% block.loc.de="Rakete"
        Rocket,
        //% block="moon"
        //% block.loc.de="Mond"
        Moon,
        //% block="umbrella"
        //% block.loc.de="Regenschirm"
        Umbrella,
        //% block="fir tree"
        //% block.loc.de="Tanne"
        Tree,
        //% block="question mark"
        //% block.loc.de="Fragezeichen"
        Question,
        //% block="exclamation mark"
        //% block.loc.de="Ausrufezeichen"
        Exclamation
    }

    const ICON_SIZE = 16;
    const GLYPH_HEIGHT = 8;
    const SPACE_WIDTH = 3;
    const LETTER_SPACING = 1;
    const GLYPH_FIRST_BIT = 0x80;
    const ICON_FIRST_BIT = 0x8000;
    const FIRST_PRINTABLE = 32;
    const LAST_PRINTABLE = 126;
    const UNKNOWN_GLYPH = 63; // "?"

    /** Pre-defined 16x16 icons as one number per row (the highest bit is the leftmost pixel). */
    const icons: number[][] = [
        [2016, 6168, 8196, 16386, 19506, 37449, 32769, 32769, 40953, 40953, 36849, 17346, 16386, 8196, 6168, 2016], // LaughingSmiley
        [2016, 6168, 8196, 16386, 19506, 35889, 35889, 32769, 32769, 36873, 34833, 18402, 16386, 8196, 6168, 2016], // SmilingSmiley
        [2016, 6168, 8196, 16386, 19506, 35889, 35889, 32769, 32769, 32769, 36849, 16386, 16386, 8196, 6168, 2016], // FlatSmiley
        [2016, 6168, 8196, 17442, 18450, 35889, 35889, 32769, 32769, 32769, 33729, 19506, 16386, 8196, 6168, 2016], // WorriedSmiley
        [2016, 6168, 8196, 16386, 19506, 35889, 35889, 34833, 34833, 32769, 33729, 17442, 18450, 8196, 6168, 2016], // SadSmiley
        [0, 15420, 32382, 65535, 65535, 65535, 65535, 32766, 16380, 8184, 4080, 2016, 960, 384, 0, 0], // BigHeart
        [0, 0, 0, 6168, 15420, 16380, 16380, 8184, 4080, 2016, 960, 384, 0, 0, 0, 0], // MediumHeart
        [0, 0, 0, 0, 3120, 7800, 8184, 8184, 4080, 2016, 960, 384, 0, 0, 0, 0], // SmallHeart
        [0, 4080, 16380, 32766, 32766, 25542, 25542, 25542, 32382, 32766, 16380, 4080, 2640, 2640, 4080, 0], // Skull1
        [2016, 4080, 8184, 5064, 5064, 7800, 4080, 1440, 49155, 57351, 14364, 3696, 960, 3696, 57351, 49155], // Skull2
        [0, 0, 128, 192, 224, 32736, 32760, 32764, 32764, 32760, 32736, 224, 192, 128, 0, 0], // ArrowRight
        [0, 0, 256, 768, 1792, 2046, 8190, 16382, 16382, 8190, 2046, 1792, 768, 256, 0, 0], // ArrowLeft
        [384, 384, 8196, 4104, 384, 2016, 2016, 53235, 53235, 2016, 2016, 384, 4104, 8196, 384, 384], // Sun
        [0, 24582, 28686, 14364, 7224, 3696, 2016, 960, 960, 2016, 3696, 7224, 14364, 28686, 24582, 0], // Cross
        [448, 992, 995, 454, 140, 1016, 3520, 6592, 12736, 448, 864, 1584, 3096, 3084, 6150, 14343], // DancerRight
        [384, 960, 50115, 24966, 12684, 8184, 960, 960, 960, 960, 1632, 3120, 3120, 3120, 3120, 15420], // DancerCenter
        [896, 1984, 51136, 25472, 12544, 8128, 944, 920, 908, 896, 1728, 3168, 6192, 12336, 24600, 57372], // DancerLeft
        [0, 2046, 2046, 2046, 1542, 1542, 1542, 1542, 1542, 1542, 1542, 15934, 32382, 32382, 15420, 0], // MusicNote
        [2016, 8184, 14364, 30726, 27654, 50691, 49923, 49539, 49347, 49251, 49203, 24606, 24590, 14364, 8184, 2016], // Forbidden
        [0, 0, 384, 960, 960, 4080, 8184, 16380, 2016, 2016, 2016, 2016, 2016, 2016, 2016, 0], // ArrowUp
        [0, 2016, 2016, 2016, 2016, 2016, 2016, 2016, 16380, 8184, 4080, 960, 960, 384, 0, 0], // ArrowDown
        [0, 0, 3, 7, 14, 28, 56, 112, 49376, 57792, 29568, 16128, 7680, 3072, 0, 0], // Check
        [384, 384, 960, 960, 2016, 65535, 32766, 16380, 8184, 8184, 16380, 15420, 30750, 24582, 0, 0], // Star
        [124, 248, 496, 992, 1984, 3968, 8184, 16368, 480, 960, 1920, 1792, 3584, 3072, 6144, 4096], // Lightning
        [384, 960, 2016, 4080, 8184, 16380, 32766, 65535, 16380, 10212, 10212, 16380, 15420, 15420, 15420, 15420], // House
        [0, 2016, 8184, 16380, 32766, 26598, 17346, 19410, 19410, 26598, 32766, 32766, 32766, 32766, 28278, 18018], // Ghost
        [384, 384, 960, 16380, 8196, 11892, 43605, 44661, 40965, 42981, 8196, 16380, 960, 8184, 6168, 14364], // Robot
        [0, 16386, 24582, 28686, 24570, 16386, 32769, 38937, 38937, 32769, 33153, 57735, 32769, 25542, 6168, 2016], // Cat
        [384, 960, 2016, 2016, 3696, 3120, 3696, 4080, 4080, 8184, 16380, 14316, 10212, 576, 384, 0], // Rocket
        [0, 960, 3840, 7680, 15360, 31744, 31744, 31744, 32256, 32256, 32640, 16376, 8188, 4080, 960, 0], // Moon
        [384, 2016, 8184, 16380, 32766, 65535, 65535, 52851, 384, 384, 384, 384, 384, 3456, 3968, 1792], // Umbrella
        [384, 960, 2016, 4080, 8184, 2016, 4080, 8184, 16380, 4080, 8184, 16380, 32766, 960, 960, 960], // Tree
        [0, 2016, 4080, 7224, 6168, 24, 56, 112, 224, 448, 384, 384, 0, 384, 384, 0], // Question
        [0, 960, 960, 960, 960, 960, 960, 960, 960, 960, 384, 0, 0, 960, 960, 0], // Exclamation
    ];

    /** Pixels in color 2, same format as "icons". */

    const iconColor2: number[][] = [
        [0, 0, 0, 0, 3120, 4680, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // LaughingSmiley
        [0, 0, 0, 0, 3120, 3120, 3120, 0, 0, 0, 0, 0, 0, 0, 0, 0], // SmilingSmiley
        [0, 0, 0, 0, 3120, 3120, 3120, 0, 0, 0, 0, 0, 0, 0, 0, 0], // FlatSmiley
        [0, 0, 0, 1056, 2064, 3120, 3120, 0, 0, 0, 0, 0, 0, 0, 0, 0], // WorriedSmiley
        [0, 0, 0, 0, 3120, 3120, 3120, 2064, 0, 0, 0, 0, 0, 0, 0, 0], // SadSmiley
        [0, 15420, 16962, 33153, 32769, 32769, 32769, 16386, 8196, 4104, 2064, 1056, 576, 384, 0, 0], // BigHeart
        [0, 0, 0, 6168, 9252, 9156, 8196, 4104, 2064, 1056, 576, 384, 0, 0, 0, 0], // MediumHeart
        [0, 0, 0, 0, 3120, 4680, 4488, 4104, 2064, 1056, 576, 384, 0, 0, 0, 0], // SmallHeart
        [0, 0, 0, 0, 0, 7224, 7224, 7224, 0, 0, 0, 0, 0, 0, 0, 0], // Skull1
        [0, 0, 0, 0, 0, 0, 0, 0, 49155, 57351, 14364, 3696, 960, 3696, 57351, 49155], // Skull2
        [0, 0, 128, 192, 192, 960, 960, 960, 960, 960, 960, 192, 192, 128, 0, 0], // ArrowRight
        [0, 0, 256, 768, 768, 960, 960, 960, 960, 960, 960, 768, 768, 256, 0, 0], // ArrowLeft
        [384, 384, 0, 0, 0, 0, 0, 49155, 49155, 0, 0, 0, 0, 0, 384, 384], // Sun
        [0, 6, 14, 28, 56, 112, 32, 0, 0, 1024, 3584, 7168, 14336, 28672, 24576, 0], // Cross
        [0, 0, 3, 6, 140, 1016, 3520, 6592, 12736, 448, 0, 0, 0, 0, 0, 0], // DancerRight
        [0, 0, 49155, 24582, 12684, 8184, 960, 960, 960, 960, 0, 0, 0, 0, 0, 0], // DancerCenter
        [0, 1024, 50176, 24576, 12544, 8128, 944, 920, 908, 896, 0, 0, 0, 0, 0, 0], // DancerLeft
        [0, 2046, 2046, 2046, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // MusicNote
        [0, 0, 0, 6144, 3072, 1536, 768, 384, 192, 96, 48, 24, 8, 0, 0, 0], // Forbidden
        [0, 0, 0, 0, 0, 0, 8184, 16380, 2016, 2016, 0, 0, 0, 0, 0, 0], // ArrowUp
        [0, 0, 0, 0, 0, 0, 2016, 2016, 16380, 8184, 0, 0, 0, 0, 0, 0], // ArrowDown
        [0, 0, 0, 0, 0, 0, 0, 0, 49152, 57344, 28672, 14336, 6144, 2048, 0, 0], // Check
        [384, 384, 576, 576, 1056, 63519, 16386, 8196, 4104, 4104, 9156, 9252, 22554, 24582, 0, 0], // Star
        [124, 136, 272, 544, 1088, 2176, 4216, 15888, 288, 576, 1152, 0, 0, 0, 0, 0], // Lightning
        [384, 960, 2016, 4080, 8184, 16380, 32766, 65535, 0, 0, 0, 0, 0, 0, 0, 0], // House
        [0, 0, 0, 0, 0, 6168, 7224, 1056, 1056, 6168, 0, 0, 0, 0, 0, 0], // Ghost
        [0, 0, 0, 0, 0, 3696, 3696, 3696, 0, 0, 0, 0, 0, 0, 0, 0], // Robot
        [0, 0, 0, 0, 0, 0, 0, 6168, 6168, 0, 0, 0, 0, 0, 0, 0], // Cat
        [0, 0, 0, 0, 384, 960, 384, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Rocket
        [0, 0, 16, 56, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Moon
        [0, 1632, 3696, 3696, 20082, 52851, 52851, 52851, 0, 0, 0, 0, 0, 0, 0, 0], // Umbrella
        [384, 0, 0, 512, 0, 0, 64, 1024, 0, 16, 0, 2176, 0, 0, 0, 0], // Tree
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 384, 384, 0], // Question
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 960, 960, 0], // Exclamation
    ];

    /** Pixels in color 3. */
    const iconColor3: number[][] = [
        [0, 0, 0, 0, 0, 0, 0, 0, 8184, 8184, 4080, 960, 0, 0, 0, 0], // LaughingSmiley
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 4104, 2064, 2016, 0, 0, 0, 0], // SmilingSmiley
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4080, 0, 0, 0, 0, 0], // FlatSmiley
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 960, 3120, 0, 0, 0, 0], // WorriedSmiley
        [0, 0, 0, 0, 0, 0, 0, 0, 2064, 0, 960, 1056, 2064, 0, 0, 0], // SadSmiley
        [0, 0, 0, 12288, 8192, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // BigHeart
        [0, 0, 0, 0, 0, 3072, 2048, 0, 0, 0, 0, 0, 0, 0, 0, 0], // MediumHeart
        [0, 0, 0, 0, 0, 0, 1536, 1024, 0, 0, 0, 0, 0, 0, 0, 0], // SmallHeart
        [0, 0, 0, 0, 0, 0, 0, 0, 384, 0, 0, 0, 4080, 4080, 4080, 0], // Skull1
        [0, 0, 0, 3120, 3120, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Skull2
        [0, 0, 0, 0, 32, 32, 56, 60, 60, 56, 32, 32, 0, 0, 0, 0], // ArrowRight
        [0, 0, 0, 0, 1024, 1024, 7168, 15360, 15360, 7168, 1024, 1024, 0, 0, 0, 0], // ArrowLeft
        [0, 0, 8196, 4104, 0, 0, 0, 0, 0, 0, 0, 0, 4104, 8196, 0, 0], // Sun
        [0, 0, 0, 0, 0, 0, 960, 960, 960, 960, 0, 0, 0, 0, 0, 0], // Cross
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 864, 1584, 3096, 3084, 6150, 14343], // DancerRight
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1632, 3120, 3120, 3120, 3120, 15420], // DancerCenter
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1728, 3168, 6192, 12336, 24600, 57372], // DancerLeft
        [0, 0, 0, 0, 1542, 1542, 1542, 1542, 1542, 1542, 1542, 0, 0, 0, 0, 0], // MusicNote
        [0, 0, 2016, 2040, 5112, 14844, 15612, 15996, 16188, 16284, 16332, 8160, 8176, 2016, 0, 0], // Forbidden
        [0, 0, 384, 960, 960, 4080, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // ArrowUp
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4080, 960, 960, 384, 0, 0], // ArrowDown
        [0, 0, 3, 7, 14, 12, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0], // Check
        [0, 0, 0, 0, 0, 0, 960, 960, 960, 960, 0, 0, 0, 0, 0, 0], // Star
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1792, 3584, 3072, 6144, 4096], // Lightning
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 6168, 6168, 0, 960, 960, 960, 960], // House
        [0, 0, 0, 0, 0, 0, 0, 6168, 6168, 0, 0, 0, 0, 0, 0, 0], // Ghost
        [384, 384, 960, 0, 0, 0, 0, 0, 0, 2016, 0, 0, 0, 0, 0, 0], // Robot
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 384, 24966, 0, 960, 0, 0], // Cat
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14364, 12300, 8196, 576, 384, 384], // Rocket
        [4, 128, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0], // Moon
        [0, 0, 0, 0, 0, 0, 0, 0, 384, 384, 384, 384, 384, 3456, 3968, 1792], // Umbrella
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 960, 960, 960], // Tree
        [0, 0, 0, 0, 0, 0, 0, 112, 224, 448, 384, 384, 0, 0, 0, 0], // Question
        [0, 0, 0, 0, 0, 0, 960, 960, 960, 960, 384, 0, 0, 0, 0, 0], // Exclamation
    ];




    /** 6x8 glyphs for the printable ASCII characters, 8 bytes each (the highest bit is the leftmost pixel). */
    const font = hex`
        0000000000000000 1038381010001000 6C6C480000000000 00287C28287C2800
        2038403008701000 64640810204C4C00 2050502054483400 3030200000000000
        1020202020201000 2010101010102000 0028387C38280000 0010107C10100000
        0000000000303020 0000007C00000000 0000000000303000 0004081020400000
        38444C5464443800 1030101010103800 3844041820407C00 3844043804443800
        081828487C080800 7C40407804443800 1820407844443800 7C04081020202000
        3844443844443800 3844443C04083000 0000303000303000 0000303000303020
        0810204020100800 00007C00007C0000 2010080408102000 3844041810001000
        38445C545C403800 384444447C444400 7844447844447800 3844404040443800
        7844444444447800 7C40407840407C00 7C40407840404000 3844405C44443C00
        4444447C44444400 3810101010103800 0404040444443800 4448506050484400
        4040404040407C00 446C544444444400 4464544C44444400 3844444444443800
        7844447840404000 3844444454483400 7844447848444400 3844403804443800
        7C10101010101000 4444444444443800 4444444444281000 4444545454542800
        4444281028444400 4444442810101000 7808102040407800 3820202020203800
        0040201008040000 3808080808083800 1028440000000000 00000000000000FC
        3030100000000000 000038043C443C00 4040784444447800 0000384440443800
        04043C4444443C00 0000384478403800 1820207820202000 00003C44443C0438
        4040704848484800 1000101010101800 0800180808084830 4040485060504800
        1010101010101800 0000685454444400 0000704848484800 0000384444443800
        0000784444447840 00003C4444443C04 0000582420207000 0000384038043800
        0020782020281000 0000484848582800 0000444444281000 00004444547C2800
        0000484830484800 0000484848381060 0000780830407800 1820206020201800
        1010100010101000 3008080C08083000 2850000000000000
    `;

    /** Glyphs for the German umlauts: ä ö ü Ä Ö Ü. */
    const umlautGlyphs: number[][] = [
        [0x28, 0x00, 0x38, 0x04, 0x3c, 0x44, 0x3c, 0x00], // ä
        [0x28, 0x00, 0x38, 0x44, 0x44, 0x44, 0x38, 0x00], // ö
        [0x28, 0x00, 0x44, 0x44, 0x44, 0x4c, 0x34, 0x00], // ü
        [0x28, 0x38, 0x44, 0x44, 0x7c, 0x44, 0x44, 0x00], // Ä
        [0x28, 0x38, 0x44, 0x44, 0x44, 0x44, 0x38, 0x00], // Ö
        [0x28, 0x44, 0x44, 0x44, 0x44, 0x44, 0x38, 0x00]  // Ü
    ];

    /**
     * Creates a LED matrix.
     * @param pin the connector of the matrix, eg: informatiktheaterMatrix.MatrixPin.P2
     * @param size the size of the matrix, eg: informatiktheaterMatrix.MatrixSize.Size16x16
     * @param powerSource where the matrix is powered from, eg: informatiktheaterStrip.PowerSource.Internal
     */
    //% blockId=informatiktheater_createMatrix
    //% block="matrix at pin %pin|with size %size|power source %powerSource"
    //% block.loc.de="Matrix auf Pin %pin|mit einer Grösse von %size|Spannungsquelle %powerSource"
    //% powerSource.defl=informatiktheaterStrip.PowerSource.Internal
    //% blockSetVariable=matrix
    //% parts="neopixel"
    //% group="Setup" weight=110
    //% help=github:informatiktheater/docs/matrix
    export function createMatrix(pin: MatrixPin, size: MatrixSize, powerSource: informatiktheaterStrip.PowerSource): Matrix {
        let width = 16;
        let height = 16;
        switch (size) {
            case MatrixSize.Size32x8: width = 32; height = 8; break;
            case MatrixSize.Size64x8: width = 64; height = 8; break;
            case MatrixSize.Size8x8: width = 8; height = 8; break;
            case MatrixSize.Size20x20: width = 20; height = 20; break;
        }
        const matrix = new Matrix();
        matrix.strip = informatiktheaterStrip.createStrip(pin as number as informatiktheaterStrip.StripPin, width * height, powerSource);
        matrix.width = width;
        matrix.height = height;
        return matrix;
    }

    /** A character with its own width. */
    class Glyph {
        rows: number[];
        width: number;

        constructor(rows: number[], width: number) {
            this.rows = rows;
            this.width = width;
        }
    }

    /**
     * Removes the empty columns of a glyph. Digits all keep the same width.
     */
    function toGlyph(rows: number[], isDigit: boolean): Glyph {
        let used = 0;
        for (let i = 0; i < rows.length; i++) used |= rows[i];
        if (used == 0) return new Glyph(rows, SPACE_WIDTH);

        let left = 0;
        while (!(used & (GLYPH_FIRST_BIT >> left))) left++;
        let right = 7;
        while (!(used & (GLYPH_FIRST_BIT >> right))) right--;
        if (isDigit) {
            left = 1;
            right = 5;
        }

        const shifted: number[] = [];
        for (let i = 0; i < rows.length; i++) shifted.push((rows[i] << left) & 0xff);
        return new Glyph(shifted, right - left + 1);
    }

    /**
     * Finds the glyphs for a text.
     * Characters that are not available are shown as "?".
     * Umlauts are accepted as UTF-8 bytes (0xC3 + byte) as well as single characters.
     */
    function glyphsForText(text: string): Glyph[] {
        const glyphs: Glyph[] = [];
        let i = 0;
        while (i < text.length) {
            let code = text.charCodeAt(i);
            i++;
            if (code == 0xc3 && i < text.length) {
                code = 0xc0 + (text.charCodeAt(i) - 0x80); // UTF-8 two byte form of U+00C0 to U+00FF
                i++;
            }
            const isDigit = code >= 48 && code <= 57;
            glyphs.push(toGlyph(glyphForCode(code), isDigit));
        }
        return glyphs;
    }

    function glyphForCode(code: number): number[] {
        switch (code) {
            case 0xe4: return umlautGlyphs[0];
            case 0xf6: return umlautGlyphs[1];
            case 0xfc: return umlautGlyphs[2];
            case 0xc4: return umlautGlyphs[3];
            case 0xd6: return umlautGlyphs[4];
            case 0xdc: return umlautGlyphs[5];
        }
        if (code < FIRST_PRINTABLE || code > LAST_PRINTABLE) code = UNKNOWN_GLYPH;
        const rows: number[] = [];
        for (let row = 0; row < GLYPH_HEIGHT; row++) {
            rows.push(font.getNumber(NumberFormat.UInt8BE, (code - FIRST_PRINTABLE) * GLYPH_HEIGHT + row));
        }
        return rows;
    }

    /**
     * One row of colors of a pixel picture.
     */
    export class ColorPattern {
        private colorList: number[];

        constructor(colors: number[]) {
            this.colorList = colors.slice(0);
        }

        getColors(): number[] {
            return this.colorList;
        }
    }

    /**
     * A matrix of LEDs. The LEDs are arranged as a strip that is wound through the matrix.
     * The origin (0, 0) is the top left corner, x grows to the right and y grows downwards.
     */
    export class Matrix {
        strip: informatiktheaterStrip.Strip;
        width: number;
        height: number;

        /**
         * Sends the colors to the LEDs.
         */
        //% blockId=informatiktheater_matrixShow
        //% block="%matrix| show"
        //% block.loc.de="%matrix| anzeigen"
        //% group="Features"
        //% help=github:informatiktheater/docs/matrix
        show(): void {
            this.strip.show();
        }

        /**
         * Sets the brightness.
         * @param setpoint brightness from 0 (off) to 255 (full), eg: 32
         */
        //% blockId=informatiktheater_matrixSetBrightness
        //% block="%matrix set brightness (0-255) %setpoint"
        //% block.loc.de="%matrix setze Helligkeit auf (0-255) %setpoint"
        //% setpoint.defl=32 setpoint.min=0 setpoint.max=255
        //% group="Setup" weight=41
        //% help=github:informatiktheater/docs/matrix
        setBrightness(setpoint: number): void {
            this.strip.setBrightness(setpoint);
        }

        /**
         * Turns all LEDs off.
         */
        //% blockId=informatiktheater_matrixClear
        //% block="%matrix| clear"
        //% block.loc.de="%matrix| ausschalten"
        //% weight=25
        //% group="Features"
        //% help=github:informatiktheater/docs/matrix
        clear(): void {
            this.strip.clear();
            this.strip.show();
        }

        /**
         * Sets the color of one LED. Call `show` to see the change.
         * LEDs outside of the matrix are ignored.
         * @param x column, counted from the left starting at 0, eg: 0
         * @param y row, counted from the top starting at 0, eg: 0
         * @param color the color, eg: informatiktheaterStrip.NamedColor.Red
         */
        //% blockId=informatiktheater_matrixSetPixel
        //% block="%matrix| set pixel x %x| y %y| to color %color"
        //% block.loc.de="%matrix| setze Pixel x %x| y %y| auf Farbe %color"
        //% weight=40
        //% color.shadow=informatiktheater_namedColor
        //% group="Features"
        //% help=github:informatiktheater/docs/matrix
        setPixel(x: number, y: number, color: number): void {
            if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
            let index = 0;
            if (this.width == this.height && this.width != 16) {
                // 8x8 and 20x20: one row after the other
                index = y * this.width + x;
            } else if (x % 2 == 0) {
                // 16x16, 32x8 and 64x8: even columns run from top to bottom
                index = x * this.height + y;
            } else {
                // odd columns run from bottom to top
                index = x * this.height + (this.height - 1 - y);
            }
            this.strip.setPixelColor(index, color);
        }

        /**
         * Shows a text without clearing the matrix before. Each character has its own width.
         * @param text the text to show, eg: "Hello"
         * @param xOffset column of the first character, eg: 0
         * @param color the color, eg: informatiktheaterStrip.NamedColor.White
         */
        //% blockId=informatiktheater_matrixShowText
        //% block="%matrix text: %text|shift: %xOffset|color: %color"
        //% block.loc.de="%matrix Text: %text|verschieben: %xOffset|Farbe: %color"
        //% color.shadow=informatiktheater_namedColor
        //% xOffset.defl=0 xOffset.min=0 xOffset.max=32
        //% group="Features"
        //% help=github:informatiktheater/docs/matrix
        showText(text: string, xOffset: number, color: number): void {
            const glyphs = glyphsForText(text);
            let x = xOffset;
            for (let i = 0; i < glyphs.length; i++) {
                this.drawBitmap(glyphs[i].rows, x, glyphs[i].width, GLYPH_HEIGHT, color, GLYPH_FIRST_BIT);
                x += glyphs[i].width + LETTER_SPACING;
            }
            this.strip.show();
        }

        /**
         * Scrolls a text from the right to the left across the matrix.
         * @param text the text to scroll, eg: "Hello"
         * @param speed steps per second from 1 to 200, eg: 50
         * @param color the color, eg: informatiktheaterStrip.NamedColor.White
         */
        //% blockId=informatiktheater_matrixScrollText
        //% block="%matrix text: %text|speed (0-200): %speed|color: %color"
        //% block.loc.de="%matrix Fliesstext: %text|Geschwindigkeit: %speed|Farbe: %color"
        //% color.shadow=informatiktheater_namedColor
        //% speed.min=1 speed.max=200 speed.defl=40
        //% group="Features"
        //% help=github:informatiktheater/docs/matrix
        scrollText(text: string, speed: number, color: number): void {
            const glyphs = glyphsForText(text);
            const pause = Math.idiv(1000, Math.clamp(1, 200, Math.round(speed)));
            let textWidth = 0;
            for (let i = 0; i < glyphs.length; i++) {
                textWidth += glyphs[i].width + LETTER_SPACING;
            }

            this.strip.clear();
            for (let x = this.width; x > -textWidth; x--) {
                let glyphX = x;
                for (let i = 0; i < glyphs.length; i++) {
                    const glyph = glyphs[i];
                    if (glyphX < this.width && glyphX + glyph.width > 0) {
                        this.drawBitmap(glyph.rows, glyphX, glyph.width, GLYPH_HEIGHT, color, GLYPH_FIRST_BIT);
                    }
                    glyphX += glyph.width + LETTER_SPACING;
                }
                this.strip.show();
                basic.pause(pause);
                this.strip.clear();
            }
        }

        /**
         * Shows a pre-defined picture. It needs a 16x16 matrix and is ignored by other matrices.
         * @param icon the picture, eg: informatiktheaterMatrix.Icon.BigHeart
         * @param color the color, eg: informatiktheaterStrip.NamedColor.Red
         */
        //% blockId=informatiktheater_matrixDrawIcon
        //% block="%matrix icon 16x16: %icon|color: %color"
        //% block.loc.de="%matrix Icon 16x16: %icon|Farbe: %color"
        //% color.shadow=informatiktheater_namedColor
        //% group="Features"
        //% help=github:informatiktheater/docs/matrix
        drawIcon(icon: Icon, color: number): void {
            if (this.width != ICON_SIZE || this.height != ICON_SIZE) return;
            this.drawBitmap(icons[icon], 0, ICON_SIZE, ICON_SIZE, color, ICON_FIRST_BIT);
            this.strip.show();
        }


        /**
         * Shows a pre-defined picture in three colors. It needs a 16x16 matrix and is ignored by other matrices.
         * @param icon the picture, eg: informatiktheaterMatrix.Icon.Rocket
         * @param color1 the first color, eg: informatiktheaterStrip.NamedColor.White
         * @param color2 the second color, eg: informatiktheaterStrip.NamedColor.Blue
         * @param color3 the third color, eg: informatiktheaterStrip.NamedColor.Red
         */
        //% blockId=informatiktheater_matrixDrawIcon3
        //% block="%matrix icon 16x16: %icon|color 1: %color1|color 2: %color2|color 3: %color3"
        //% block.loc.de="%matrix Icon 16x16: %icon|Farbe 1: %color1|Farbe 2: %color2|Farbe 3: %color3"
        //% color1.shadow=informatiktheater_namedColor
        //% color2.shadow=informatiktheater_namedColor
        //% color3.shadow=informatiktheater_namedColor
        //% group="Features"
        //% help=github:informatiktheater/docs/matrix
        drawIcon3(icon: Icon, color1: number, color2: number, color3: number): void {
            if (this.width != ICON_SIZE || this.height != ICON_SIZE) return;
            this.drawBitmap(icons[icon], 0, ICON_SIZE, ICON_SIZE, color1, ICON_FIRST_BIT);
            this.drawBitmap(iconColor2[icon], 0, ICON_SIZE, ICON_SIZE, color2, ICON_FIRST_BIT);
            this.drawBitmap(iconColor3[icon], 0, ICON_SIZE, ICON_SIZE, color3, ICON_FIRST_BIT);
            this.strip.show();






        }




        /**
         * Sets all LEDs from a list of rows and shows the result.
         * @param rows one ColorPattern per matrix row
         * @param rowCount number of rows
         * @param columnCount number of columns
         */
        setMatrix(rows: ColorPattern[], rowCount: number, columnCount: number): void {
            for (let y = 0; y < rowCount; y++) {
                const rowColors = rows[y].getColors();
                for (let x = 0; x < columnCount; x++) {
                    this.setPixel(x, y, rowColors[x]);
                }
            }
            this.show();
        }

        /**
         * Shows a pixel picture on a 16x16 matrix. Each row of the picture is one row of the matrix.
         */
        //% blockId=informatiktheater_setMatrix16
        //% block="matrix %matrix %c_0|%c_1|%c_2|%c_3|%c_4|%c_5|%c_6|%c_7|%c_8|%c_9|%c_10|%c_11|%c_12|%c_13|%c_14|%c_15"
        //% weight=10
        //% group="Features"
        //% c_0.shadow=informatiktheater_colorForLed16  c_1.shadow=informatiktheater_colorForLed16  c_2.shadow=informatiktheater_colorForLed16
        //% c_3.shadow=informatiktheater_colorForLed16  c_4.shadow=informatiktheater_colorForLed16  c_5.shadow=informatiktheater_colorForLed16
        //% c_6.shadow=informatiktheater_colorForLed16  c_7.shadow=informatiktheater_colorForLed16  c_8.shadow=informatiktheater_colorForLed16
        //% c_9.shadow=informatiktheater_colorForLed16  c_10.shadow=informatiktheater_colorForLed16  c_11.shadow=informatiktheater_colorForLed16
        //% c_12.shadow=informatiktheater_colorForLed16  c_13.shadow=informatiktheater_colorForLed16  c_14.shadow=informatiktheater_colorForLed16
        //% c_15.shadow=informatiktheater_colorForLed16
        //% help=github:informatiktheater/docs/matrix
        setMatrix16(
            c_0: ColorPattern, c_1: ColorPattern, c_2: ColorPattern, c_3: ColorPattern,
            c_4: ColorPattern, c_5: ColorPattern, c_6: ColorPattern, c_7: ColorPattern,
            c_8: ColorPattern, c_9: ColorPattern, c_10: ColorPattern, c_11: ColorPattern,
            c_12: ColorPattern, c_13: ColorPattern, c_14: ColorPattern, c_15: ColorPattern
        ): void {
            this.setMatrix([c_0, c_1, c_2, c_3, c_4, c_5, c_6, c_7, c_8, c_9, c_10, c_11, c_12, c_13, c_14, c_15], 16, 16);
        }


        /**
         * Shows a pixel picture on a 32x8 matrix. Each row of the picture is one row of the matrix.
         */
        //% blockId=informatiktheater_setMatrix32x8
        //% block="matrix %matrix %c_0|%c_1|%c_2|%c_3|%c_4|%c_5|%c_6|%c_7"
        //% weight=9
        //% group="Features"
        //% c_0.shadow=informatiktheater_colorForLed32  c_1.shadow=informatiktheater_colorForLed32  c_2.shadow=informatiktheater_colorForLed32
        //% c_3.shadow=informatiktheater_colorForLed32  c_4.shadow=informatiktheater_colorForLed32  c_5.shadow=informatiktheater_colorForLed32
        //% c_6.shadow=informatiktheater_colorForLed32  c_7.shadow=informatiktheater_colorForLed32
        //% help=github:informatiktheater/docs/matrix
        setMatrix32x8(
            c_0: ColorPattern, c_1: ColorPattern, c_2: ColorPattern, c_3: ColorPattern,
            c_4: ColorPattern, c_5: ColorPattern, c_6: ColorPattern, c_7: ColorPattern
        ): void {
            this.setMatrix([c_0, c_1, c_2, c_3, c_4, c_5, c_6, c_7], 8, 32);
        }

        /**
         * Draws a bitmap, vertically centered. Only the lit pixels of the bitmap are drawn.
         * @param bitmap one number per row, one bit per pixel (the highest bit is the leftmost pixel)
         * @param x column of the left edge of the bitmap
         * @param bitmapWidth number of columns of the bitmap
         * @param bitmapHeight number of rows of the bitmap
         * @param color the color of the lit pixels
         * @param firstBit the bit of the leftmost pixel
         */
        private drawBitmap(bitmap: number[], x: number, bitmapWidth: number, bitmapHeight: number, color: number, firstBit: number): void {
            const top = Math.idiv(this.height - bitmapHeight, 2);
            for (let column = 0; column < bitmapWidth; column++) {
                const mask = firstBit >> column;
                for (let row = 0; row < bitmapHeight; row++) {
                    if (bitmap[row] & mask) {
                        this.setPixel(x + column, top + row, color);
                    }
                }
            }
        }
    }

    /**
     * One row of 16 LEDs for a pixel picture. Pick the color of each LED.
     */
    //% blockId=informatiktheater_colorForLed16
    //% block="$c_1|$c_2|$c_3|$c_4|$c_5|$c_6|$c_7|$c_8|$c_9|$c_10|$c_11|$c_12|$c_13|$c_14|$c_15|$c_16"
    //% c_1.shadow="informatiktheater_colorPicker"  c_2.shadow="informatiktheater_colorPicker"
    //% c_3.shadow="informatiktheater_colorPicker"  c_4.shadow="informatiktheater_colorPicker"
    //% c_5.shadow="informatiktheater_colorPicker"  c_6.shadow="informatiktheater_colorPicker"
    //% c_7.shadow="informatiktheater_colorPicker"  c_8.shadow="informatiktheater_colorPicker"
    //% c_9.shadow="informatiktheater_colorPicker"  c_10.shadow="informatiktheater_colorPicker"
    //% c_11.shadow="informatiktheater_colorPicker"  c_12.shadow="informatiktheater_colorPicker"
    //% c_13.shadow="informatiktheater_colorPicker"  c_14.shadow="informatiktheater_colorPicker"
    //% c_15.shadow="informatiktheater_colorPicker"  c_16.shadow="informatiktheater_colorPicker"
    //% c_1.defl='#000000'  c_2.defl='#000000'  c_3.defl='#000000'  c_4.defl='#000000'
    //% c_5.defl='#000000'  c_6.defl='#000000'  c_7.defl='#000000'  c_8.defl='#000000'
    //% c_9.defl='#000000'  c_10.defl='#000000'  c_11.defl='#000000'  c_12.defl='#000000'
    //% c_13.defl='#000000'  c_14.defl='#000000'  c_15.defl='#000000'  c_16.defl='#000000'
    //% inlineInputMode=inline
    //% group="Colors" weight=4
    //% help=github:informatiktheater/docs/matrix
    export function colorForLed16(
        c_1: number, c_2: number, c_3: number, c_4: number,
        c_5: number, c_6: number, c_7: number, c_8: number,
        c_9: number, c_10: number, c_11: number, c_12: number,
        c_13: number, c_14: number, c_15: number, c_16: number
    ): ColorPattern {
        return new ColorPattern([
            c_1, c_2, c_3, c_4, c_5, c_6, c_7, c_8,
            c_9, c_10, c_11, c_12, c_13, c_14, c_15, c_16
        ]);
    }

    /**
     * One row of 32 LEDs for a pixel picture. Pick the color of each LED.
     */
    //% blockId=informatiktheater_colorForLed32
    //% block="$c_1|$c_2|$c_3|$c_4|$c_5|$c_6|$c_7|$c_8|$c_9|$c_10|$c_11|$c_12|$c_13|$c_14|$c_15|$c_16|$c_17|$c_18|$c_19|$c_20|$c_21|$c_22|$c_23|$c_24|$c_25|$c_26|$c_27|$c_28|$c_29|$c_30|$c_31|$c_32"
    //% c_1.shadow="informatiktheater_colorPicker"  c_2.shadow="informatiktheater_colorPicker"
    //% c_3.shadow="informatiktheater_colorPicker"  c_4.shadow="informatiktheater_colorPicker"
    //% c_5.shadow="informatiktheater_colorPicker"  c_6.shadow="informatiktheater_colorPicker"
    //% c_7.shadow="informatiktheater_colorPicker"  c_8.shadow="informatiktheater_colorPicker"
    //% c_9.shadow="informatiktheater_colorPicker"  c_10.shadow="informatiktheater_colorPicker"
    //% c_11.shadow="informatiktheater_colorPicker"  c_12.shadow="informatiktheater_colorPicker"
    //% c_13.shadow="informatiktheater_colorPicker"  c_14.shadow="informatiktheater_colorPicker"
    //% c_15.shadow="informatiktheater_colorPicker"  c_16.shadow="informatiktheater_colorPicker"
    //% c_17.shadow="informatiktheater_colorPicker"  c_18.shadow="informatiktheater_colorPicker"
    //% c_19.shadow="informatiktheater_colorPicker"  c_20.shadow="informatiktheater_colorPicker"
    //% c_21.shadow="informatiktheater_colorPicker"  c_22.shadow="informatiktheater_colorPicker"
    //% c_23.shadow="informatiktheater_colorPicker"  c_24.shadow="informatiktheater_colorPicker"
    //% c_25.shadow="informatiktheater_colorPicker"  c_26.shadow="informatiktheater_colorPicker"
    //% c_27.shadow="informatiktheater_colorPicker"  c_28.shadow="informatiktheater_colorPicker"
    //% c_29.shadow="informatiktheater_colorPicker"  c_30.shadow="informatiktheater_colorPicker"
    //% c_31.shadow="informatiktheater_colorPicker"  c_32.shadow="informatiktheater_colorPicker"
    //% c_1.defl='#000000'  c_2.defl='#000000'  c_3.defl='#000000'  c_4.defl='#000000'
    //% c_5.defl='#000000'  c_6.defl='#000000'  c_7.defl='#000000'  c_8.defl='#000000'
    //% c_9.defl='#000000'  c_10.defl='#000000'  c_11.defl='#000000'  c_12.defl='#000000'
    //% c_13.defl='#000000'  c_14.defl='#000000'  c_15.defl='#000000'  c_16.defl='#000000'
    //% c_17.defl='#000000'  c_18.defl='#000000'  c_19.defl='#000000'  c_20.defl='#000000'
    //% c_21.defl='#000000'  c_22.defl='#000000'  c_23.defl='#000000'  c_24.defl='#000000'
    //% c_25.defl='#000000'  c_26.defl='#000000'  c_27.defl='#000000'  c_28.defl='#000000'
    //% c_29.defl='#000000'  c_30.defl='#000000'  c_31.defl='#000000'  c_32.defl='#000000'
    //% inlineInputMode=inline
    //% group="Colors" weight=3
    //% help=github:informatiktheater/docs/matrix
    export function colorForLed32(
        c_1: number, c_2: number, c_3: number, c_4: number,
        c_5: number, c_6: number, c_7: number, c_8: number,
        c_9: number, c_10: number, c_11: number, c_12: number,
        c_13: number, c_14: number, c_15: number, c_16: number,
        c_17: number, c_18: number, c_19: number, c_20: number,
        c_21: number, c_22: number, c_23: number, c_24: number,
        c_25: number, c_26: number, c_27: number, c_28: number,
        c_29: number, c_30: number, c_31: number, c_32: number
    ): ColorPattern {
        return new ColorPattern([
            c_1, c_2, c_3, c_4, c_5, c_6, c_7, c_8,
            c_9, c_10, c_11, c_12, c_13, c_14, c_15, c_16,
            c_17, c_18, c_19, c_20, c_21, c_22, c_23, c_24,
            c_25, c_26, c_27, c_28, c_29, c_30, c_31, c_32
        ]);
    }
}
