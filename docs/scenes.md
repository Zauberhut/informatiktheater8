# Scenes

A show is made of scenes with the numbers 1, 2, 3 and so on (up to 99). You choose how many scenes there are: a scene exists as soon as you use its number in a scene block. Every scene is programmed on its own.

## Blocks of a scene

Each scene can have three blocks. They fit together:

1. **on scene starts** runs once when the scene begins. Put the set-up here, for example setting a color, moving a servo or showing a text. It may contain pauses and loops.
2. **while scene runs** runs again and again as long as the scene is running and stops by itself when the scene changes. Put animations and reactions to sensors here.
3. **on scene ends** runs once when the scene is left, before the next scene starts.

```sig
informatiktheaterScenes.onSceneStart(1, function () {})
```

```sig
informatiktheaterScenes.whileSceneRuns(1, function () {})
```

```sig
informatiktheaterScenes.onSceneEnd(1, function () {})
```

## On scene change

```sig
informatiktheaterScenes.onSceneChange(function (fromScene, toScene) {})
```

Runs at every change, for all scenes together. The scene number is 0 when no scene is running (before the start and after the end).

## Order of a change

1. The code of the old scene ends (**on scene ends**).
2. The automatic cleanup runs (see below).
3. **on scene change** runs.
4. The new scene begins: **on scene starts**, then **while scene runs** again and again.

## Changing the scene

```sig
informatiktheaterScenes.gotoScene(2)
informatiktheaterScenes.nextScene()
informatiktheaterScenes.previousScene()
informatiktheaterScenes.nextSceneAfter(10)
```

* **go to scene** jumps to a scene number.
* **next scene** goes to the next number. After the last scene (the highest number that has code) the show stops. This can be changed to starting again with scene 1.
* **previous scene** goes back one scene.
* **next scene after seconds** changes after the given time. The timer is dropped if the scene changes earlier.

## Information

```sig
informatiktheaterScenes.currentScene()
informatiktheaterScenes.isSceneRunning(1)
informatiktheaterScenes.sceneCount()
```

* **current scene** is the number of the running scene, or 0 when no scene is running.
* **scene is running** tells whether a scene is running now. Use it to end your own loops when the scene changes.
* **number of scenes** is the highest scene number that has code.

## Start, stop and settings

```sig
informatiktheaterScenes.startShow(1)
informatiktheaterScenes.stopShow()
informatiktheaterScenes.setCleanup(true)
informatiktheaterScenes.setEndBehavior(informatiktheaterScenes.EndBehavior.Stop)
```

* **start show with scene** starts the show. Put it at the end of your program, after all scene blocks.
* **stop show** ends the show now.
* **automatic cleanup** is on at the start. At every change of scene and when the show ends, the motors are stopped and all NeoPixel strips and matrices are turned off. Switch it off if a scene should keep running things, for example a light that stays on.
* **after the last scene** is **stop** at the start. The show then ends after the last scene. With **start again** it continues with scene 1.

## Several micro:bits

```sig
informatiktheaterScenes.joinShowRadio(1)
informatiktheaterScenes.gotoSceneForAll(2)
informatiktheaterScenes.nextSceneForAll()
```

All devices of a show use the same radio group. **receive scenes in radio group** lets a device follow the scene changes of the others. **go to scene on all devices** and **next scene on all devices** change the scene here and on all other devices. Every device has its own scene blocks, so each one decides what its scene does.

## Good to know

A running block cannot be stopped from outside. A long pause or loop inside **on scene starts** keeps running after the scene has changed. Put things that repeat into **while scene runs** (it stops by itself) or ask **scene is running** in your own loop.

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
    matrix.showText("Ende", 0, informatiktheaterStrip.namedColor(informatiktheaterStrip.NamedColor.White))
})
informatiktheaterSensors.onButtonPressed(informatiktheaterSensors.ButtonPort.P16, function () {
    informatiktheaterScenes.nextScene()
})
informatiktheaterScenes.startShow(1)
```
