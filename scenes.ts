/**
 * Scenes of a show. Every scene has a number from 1 to 99 and is programmed on its own.
 */
//% weight=109 color=#3a4cf7 icon="\uf008" block="Scenes" block.loc.de="Szenen"
//% groups='["Scene","Control","Info","Show","Radio"]'
namespace informatiktheaterScenes {

    /** What happens after the last scene is over. */
    export enum EndBehavior {
        //% block="stop"
        //% block.loc.de="stoppen"
        Stop,
        //% block="start again"
        //% block.loc.de="von vorn beginnen"
        Restart
    }

    const MAX_SCENE = 99;
    const LOOP_PAUSE_MS = 1;
    const RADIO_KEY = "scene";

    /** The code blocks that belong to one scene. */
    class SceneEntry {
        start: () => void;
        loop: () => void;
        end: () => void;
    }

    const entries: SceneEntry[] = [];
    let current = 0; // 0 = no scene is running
    let generation = 0; // grows with every change, so that loops and timers of old scenes stop
    let autoCleanup = true;
    let endBehavior = EndBehavior.Stop;
    let changeHandler: (fromScene: number, toScene: number) => void;
    let requestedScene = -1; // -1 = no change waiting
    let directorBusy = false;
    let radioJoined = false;

    function entryFor(scene: number): SceneEntry {
        while (entries.length <= scene) {
            entries.push(new SceneEntry());
        }
        return entries[scene];
    }

    function clampScene(scene: number): number {
        return Math.clamp(1, MAX_SCENE, Math.round(scene));
    }

    /** The highest scene number that has code. */
    function lastScene(): number {
        let last = 0;
        for (let i = 1; i < entries.length; i++) {
            const entry = entries[i];
            if (entry.start || entry.loop || entry.end) last = i;
        }
        return last;
    }

    /** The scene that is running now, or the one that is going to run after the waiting change. */
    function plannedScene(): number {
        return requestedScene >= 0 ? requestedScene : current;
    }

    /** Switches off what the scene left behind: motors, strips and matrices. */
    function cleanUp(): void {
        informatiktheater.stopAllMotors();
        informatiktheaterStrip.switchOffAllStrips();
    }

    /**
     * Changes happen one after the other in a background task, so that a button
     * handler never has to wait until the code of the old scene is finished.
     */
    function requestScene(scene: number): void {
        requestedScene = scene;
        if (directorBusy) return;
        directorBusy = true;
        control.inBackground(function () {
            while (requestedScene >= 0) {
                const target = requestedScene;
                requestedScene = -1;
                changeScene(target);
            }
            directorBusy = false;
        });
    }

    /** Order of a change: the old scene ends, cleanup, change handler, the new scene starts. */
    function changeScene(target: number): void {
        const from = current;
        generation++; // stops the loop and the timers of the old scene
        if (from > 0) {
            const old = entryFor(from);
            if (old.end) old.end();
        }
        if (autoCleanup) cleanUp();
        current = target;
        if (changeHandler) changeHandler(from, target);
        if (target > 0) startScene(target);
    }

    function startScene(scene: number): void {
        const entry = entryFor(scene);
        generation++; // timers set while the old scene was ending are no longer valid
        const myGeneration = generation;
        if (!entry.start && !entry.loop) return;
        control.inBackground(function () {
            if (entry.start && myGeneration == generation) entry.start();
            while (entry.loop && myGeneration == generation) {
                entry.loop();
                basic.pause(LOOP_PAUSE_MS);
            }
        });
    }

    /** Finds the scene after the planned one and asks for it. Returns its number (0 = show ends). */
    function requestNext(): number {
        const planned = plannedScene();
        if (planned == 0) return 0;
        let target = planned + 1;
        if (planned >= lastScene()) {
            target = endBehavior == EndBehavior.Restart ? 1 : 0;
        }
        requestScene(target);
        return target;
    }

    // ── Code of a scene ──────────────────────────────────────────────────

    /**
     * Runs once when a scene starts. Put the set-up of the scene here.
     * @param scene the scene number, eg: 1
     */
    //% blockId=informatiktheater_onSceneStart
    //% block="on scene %scene starts"
    //% block.loc.de="wenn Szene %scene beginnt"
    //% scene.min=1 scene.max=99 scene.defl=1
    //% group="Scene" weight=100
    //% help=github:informatiktheater/docs/scenes
    export function onSceneStart(scene: number, handler: () => void): void {
        entryFor(clampScene(scene)).start = handler;
    }

    /**
     * Runs again and again as long as the scene is running, and stops by itself when the scene changes.
     * Put animations and reactions to sensors here.
     * @param scene the scene number, eg: 1
     */
    //% blockId=informatiktheater_whileSceneRuns
    //% block="while scene %scene runs"
    //% block.loc.de="solange Szene %scene läuft"
    //% scene.min=1 scene.max=99 scene.defl=1
    //% group="Scene" weight=90
    //% help=github:informatiktheater/docs/scenes
    export function whileSceneRuns(scene: number, handler: () => void): void {
        entryFor(clampScene(scene)).loop = handler;
    }

    /**
     * Runs once when a scene is left, before the next scene starts.
     * @param scene the scene number, eg: 1
     */
    //% blockId=informatiktheater_onSceneEnd
    //% block="on scene %scene ends"
    //% block.loc.de="wenn Szene %scene endet"
    //% scene.min=1 scene.max=99 scene.defl=1
    //% group="Scene" weight=80
    //% help=github:informatiktheater/docs/scenes
    export function onSceneEnd(scene: number, handler: () => void): void {
        entryFor(clampScene(scene)).end = handler;
    }

    /**
     * Runs at every change from one scene to another, for all scenes together.
     * The scene number is 0 when no scene is running (before the start or after the end).
     */
    //% blockId=informatiktheater_onSceneChange
    //% block="on scene change"
    //% block.loc.de="wenn die Szene wechselt"
    //% draggableParameters="reporter"
    //% group="Scene" weight=70
    //% help=github:informatiktheater/docs/scenes
    export function onSceneChange(handler: (fromScene: number, toScene: number) => void): void {
        changeHandler = handler;
    }

    // ── Changing the scene ───────────────────────────────────────────────

    /**
     * Goes to a scene.
     * @param scene the scene number, eg: 2
     */
    //% blockId=informatiktheater_gotoScene
    //% block="go to scene %scene"
    //% block.loc.de="gehe zu Szene %scene"
    //% scene.min=1 scene.max=99 scene.defl=2
    //% group="Control" weight=100
    //% help=github:informatiktheater/docs/scenes
    export function gotoScene(scene: number): void {
        requestScene(clampScene(scene));
    }

    /**
     * Goes to the next scene. After the last scene the show stops, or starts again with scene 1.
     */
    //% blockId=informatiktheater_nextScene
    //% block="next scene"
    //% block.loc.de="nächste Szene"
    //% group="Control" weight=90
    //% help=github:informatiktheater/docs/scenes
    export function nextScene(): void {
        requestNext();
    }

    /**
     * Goes back to the previous scene.
     */
    //% blockId=informatiktheater_previousScene
    //% block="previous scene"
    //% block.loc.de="vorherige Szene"
    //% group="Control" weight=80
    //% help=github:informatiktheater/docs/scenes
    export function previousScene(): void {
        const planned = plannedScene();
        if (planned == 0) return;
        requestScene(Math.max(1, planned - 1));
    }

    /**
     * Goes to the next scene after some seconds. The timer is dropped when the scene changes earlier.
     * @param seconds time in seconds, eg: 10
     */
    //% blockId=informatiktheater_nextSceneAfter
    //% block="next scene after %seconds seconds"
    //% block.loc.de="nächste Szene nach %seconds Sekunden"
    //% seconds.min=0 seconds.defl=10
    //% group="Control" weight=70
    //% help=github:informatiktheater/docs/scenes
    export function nextSceneAfter(seconds: number): void {
        if (plannedScene() == 0) return;
        const myGeneration = generation;
        const milliseconds = Math.max(0, Math.round(seconds * 1000));
        control.inBackground(function () {
            basic.pause(milliseconds);
            if (myGeneration == generation && requestedScene < 0) requestNext();
        });
    }

    // ── Information ──────────────────────────────────────────────────────

    /**
     * Gets the number of the scene that is running. It is 0 when no scene is running.
     */
    //% blockId=informatiktheater_currentScene
    //% block="current scene"
    //% block.loc.de="aktuelle Szene"
    //% group="Info" weight=100
    //% help=github:informatiktheater/docs/scenes
    export function currentScene(): number {
        return current;
    }

    /**
     * Tells whether a scene is running now. Use it to end your own loops when the scene changes.
     * @param scene the scene number, eg: 1
     */
    //% blockId=informatiktheater_isSceneRunning
    //% block="scene %scene is running"
    //% block.loc.de="Szene %scene läuft?"
    //% scene.min=1 scene.max=99 scene.defl=1
    //% group="Info" weight=90
    //% help=github:informatiktheater/docs/scenes
    export function isSceneRunning(scene: number): boolean {
        return current == Math.round(scene) && requestedScene < 0;
    }

    /**
     * Gets the number of scenes: the highest scene number that has code.
     */
    //% blockId=informatiktheater_sceneCount
    //% block="number of scenes"
    //% block.loc.de="Anzahl Szenen"
    //% group="Info" weight=80
    //% help=github:informatiktheater/docs/scenes
    export function sceneCount(): number {
        return lastScene();
    }

    // ── Show ─────────────────────────────────────────────────────────────

    /**
     * Starts the show with a scene. Put this block at the end of your program.
     * @param scene the first scene, eg: 1
     */
    //% blockId=informatiktheater_startShow
    //% block="start show with scene %scene"
    //% block.loc.de="Vorstellung beginnt mit Szene %scene"
    //% scene.min=1 scene.max=99 scene.defl=1
    //% group="Show" weight=100
    //% help=github:informatiktheater/docs/scenes
    export function startShow(scene: number): void {
        requestScene(clampScene(scene));
    }

    /**
     * Ends the show now. The running scene ends, then everything is cleaned up.
     */
    //% blockId=informatiktheater_stopShow
    //% block="stop show"
    //% block.loc.de="Vorstellung beenden"
    //% group="Show" weight=90
    //% help=github:informatiktheater/docs/scenes
    export function stopShow(): void {
        requestScene(0);
    }

    /**
     * Switches the automatic cleanup on or off. It is on at the start. The cleanup stops the
     * motors and turns off all strips and matrices whenever the scene changes.
     * @param on true to clean up automatically, eg: true
     */
    //% blockId=informatiktheater_setCleanup
    //% block="automatic cleanup %on"
    //% block.loc.de="automatisch aufräumen %on"
    //% on.shadow=toggleOnOff on.defl=true
    //% group="Show" weight=80
    //% help=github:informatiktheater/docs/scenes
    export function setCleanup(on: boolean): void {
        autoCleanup = on;
    }

    /**
     * Sets what happens after the last scene. The show stops at the start.
     * @param behavior what to do, eg: EndBehavior.Stop
     */
    //% blockId=informatiktheater_setEndBehavior
    //% block="after the last scene %behavior"
    //% block.loc.de="nach der letzten Szene %behavior"
    //% behavior.defl=informatiktheaterScenes.EndBehavior.Stop
    //% group="Show" weight=70
    //% help=github:informatiktheater/docs/scenes
    export function setEndBehavior(behavior: EndBehavior): void {
        endBehavior = behavior;
    }

    // ── Several micro:bits ───────────────────────────────────────────────

    /**
     * Receives scene changes from other devices. All devices of a show use the same radio group.
     * @param radioGroup the radio group from 0 to 255, eg: 1
     */
    //% blockId=informatiktheater_joinShowRadio
    //% block="receive scenes in radio group %radioGroup"
    //% block.loc.de="Szenen empfangen in Funkgruppe %radioGroup"
    //% radioGroup.min=0 radioGroup.max=255 radioGroup.defl=1
    //% group="Radio" weight=100
    //% help=github:informatiktheater/docs/scenes
    export function joinShowRadio(radioGroup: number): void {
        radio.setGroup(Math.clamp(0, 255, Math.round(radioGroup)));
        if (radioJoined) return;
        radioJoined = true;
        radio.onReceivedValue(function (name: string, value: number) {
            if (name == RADIO_KEY) requestScene(Math.clamp(0, MAX_SCENE, Math.round(value)));
        });
    }

    /**
     * Goes to a scene here and tells all other devices in the radio group to do the same.
     * @param scene the scene number, eg: 2
     */
    //% blockId=informatiktheater_gotoSceneForAll
    //% block="go to scene %scene on all devices"
    //% block.loc.de="gehe zu Szene %scene bei allen Geräten"
    //% scene.min=1 scene.max=99 scene.defl=2
    //% group="Radio" weight=90
    //% help=github:informatiktheater/docs/scenes
    export function gotoSceneForAll(scene: number): void {
        const target = clampScene(scene);
        requestScene(target);
        radio.sendValue(RADIO_KEY, target);
    }

    /**
     * Goes to the next scene here and tells all other devices in the radio group to do the same.
     */
    //% blockId=informatiktheater_nextSceneForAll
    //% block="next scene on all devices"
    //% block.loc.de="nächste Szene bei allen Geräten"
    //% group="Radio" weight=80
    //% help=github:informatiktheater/docs/scenes
    export function nextSceneForAll(): void {
        const target = requestNext();
        radio.sendValue(RADIO_KEY, target);
    }
}
